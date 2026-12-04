from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.llm.base import LLMError
from app.security import require_internal_key


router = APIRouter()


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/internal/llm-check", dependencies=[Depends(require_internal_key)])
async def llm_check(request: Request) -> dict[str, str]:
    try:
        reply = await request.app.state.llm.generate_text("Reply with a short greeting.")
    except LLMError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="LLM provider is unavailable",
        ) from None
    return {"status": "ok", "reply": reply[:160]}
