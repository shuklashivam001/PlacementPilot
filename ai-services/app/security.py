import secrets
from typing import Annotated

from fastapi import Header, HTTPException, Request, status


def require_internal_key(
    request: Request,
    supplied_key: Annotated[str | None, Header(alias="X-Internal-Key")] = None,
) -> None:
    expected_key = request.app.state.settings.ai_service_key
    if supplied_key is None or not secrets.compare_digest(supplied_key, expected_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal credentials",
        )
