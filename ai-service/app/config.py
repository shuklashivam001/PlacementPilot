import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


SERVICE_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(SERVICE_ROOT / ".env")


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str
    ai_service_key: str
    llm_model: str
    llm_provider: str


def load_settings() -> Settings:
    gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()
    ai_service_key = os.getenv("AI_SERVICE_KEY", "").strip()
    missing = [
        name
        for name, value in (
            ("GEMINI_API_KEY", gemini_api_key),
            ("AI_SERVICE_KEY", ai_service_key),
        )
        if not value
    ]
    if missing:
        names = ", ".join(missing)
        raise RuntimeError(f"Missing required environment variable(s): {names}")

    provider = os.getenv("LLM_PROVIDER", "gemini").strip().lower()
    if provider != "gemini":
        raise RuntimeError("Unsupported LLM_PROVIDER; this service currently supports gemini")

    return Settings(
        gemini_api_key=gemini_api_key,
        ai_service_key=ai_service_key,
        llm_model=os.getenv("LLM_MODEL", "").strip() or "gemini-3.5-flash-lite",
        llm_provider=provider,
    )
