import asyncio
import json
from typing import TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel, ValidationError

from app.llm.base import BaseLLM, LLMError


SchemaT = TypeVar("SchemaT", bound=BaseModel)
TRANSIENT_STATUS_CODES = {408, 429, 500, 502, 503, 504}
TIMEOUT_MS = 30_000


def _is_transient(error: Exception) -> bool:
    status_code = getattr(error, "status_code", None) or getattr(error, "code", None)
    if callable(status_code):
        try:
            status_code = status_code()
        except Exception:
            status_code = None
    if getattr(status_code, "value", None) is not None:
        status_code = status_code.value
    try:
        if int(status_code) in TRANSIENT_STATUS_CODES:
            return True
    except (TypeError, ValueError):
        pass

    name = type(error).__name__.lower()
    return any(
        marker in name
        for marker in ("timeout", "connect", "connection", "unavailable", "toomanyrequests", "internalserver")
    )


class GeminiLLM(BaseLLM):
    def __init__(self, api_key: str, model: str) -> None:
        self.model = model
        self.client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=TIMEOUT_MS,
                retry_options=types.HttpRetryOptions(attempts=1),
            ),
        )

    def _generate_sync(self, prompt: str, schema: type[BaseModel] | None = None) -> str:
        config = None
        if schema is not None:
            config = types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
            )
        response = self.client.models.generate_content(
            model=self.model,
            contents=prompt,
            config=config,
        )
        text = response.text
        if not text or not text.strip():
            raise LLMError("The model returned an empty response")
        return text.strip()

    async def _generate(self, prompt: str, schema: type[BaseModel] | None = None) -> str:
        for attempt in range(2):
            try:
                return await asyncio.to_thread(self._generate_sync, prompt, schema)
            except LLMError:
                raise
            except Exception as error:
                if attempt == 0 and _is_transient(error):
                    await asyncio.sleep(0.25)
                    continue
                raise LLMError("The model request failed") from None
        raise LLMError("The model request failed")

    async def generate_text(self, prompt: str) -> str:
        return await self._generate(prompt)

    async def generate_json(self, prompt: str, schema: type[SchemaT]) -> SchemaT:
        repair_prompt = prompt
        for attempt in range(2):
            response_text = await self._generate(repair_prompt, schema)
            try:
                payload = json.loads(response_text)
                return schema.model_validate(payload)
            except (json.JSONDecodeError, ValidationError, TypeError, ValueError):
                if attempt == 1:
                    raise LLMError("The model could not return valid structured data") from None
                repair_prompt = (
                    "Return only valid JSON that conforms to the requested schema. "
                    "Repair the previous response without adding commentary.\n"
                    f"Original request:\n{prompt}\n"
                    f"Previous response:\n{response_text}"
                )
        raise LLMError("The model could not return valid structured data")
