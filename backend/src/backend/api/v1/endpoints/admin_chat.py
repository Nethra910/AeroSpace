
import httpx

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from backend.core.config import settings
from backend.api.v1.endpoints.auth import get_current_admin

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    thread_id: str


@router.post("/stream")
async def chat_stream(
    req: ChatRequest,
    admin: dict = Depends(get_current_admin),
):
    url = f"{settings.CHATBOT_API_URL.rstrip('/')}/chat/stream"

    async def stream_response():
        try:
            async with httpx.AsyncClient(timeout=None) as client:
                async with client.stream(
                    "POST",
                    url,
                    json=req.model_dump(),
                    headers={
                        "X-API-Key": settings.CHATBOT_ADMIN_API_KEY,
                        "Accept": "text/event-stream",
                        "Content-Type": "application/json",
                    },
                ) as response:

                    if response.status_code != 200:
                        yield (
                            b'data: {"type":"error",'
                            b'"message":"Chatbot request failed."}\n\n'
                        )
                        return

                    async for chunk in response.aiter_bytes():
                        yield chunk

        except httpx.RequestError:
            yield (
                b'data: {"type":"error",'
                b'"message":"Chatbot service unavailable."}\n\n'
            )

    return StreamingResponse(
        stream_response(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
