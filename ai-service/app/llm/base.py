from abc import ABC, abstractmethod
from typing import TypeVar

from pydantic import BaseModel


SchemaT = TypeVar("SchemaT", bound=BaseModel)


class LLMError(RuntimeError):
    """Safe, user-facing error raised for model request failures."""


class BaseLLM(ABC):
    @abstractmethod
    async def generate_text(self, prompt: str) -> str:
        raise NotImplementedError

    @abstractmethod
    async def generate_json(self, prompt: str, schema: type[SchemaT]) -> SchemaT:
        raise NotImplementedError
