
import json
from urllib.parse import quote

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel, Field

from backend.core.config import settings
from backend.api.v1.endpoints.auth import get_current_admin

router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    thread_id: str


class ApprovalRequest(BaseModel):
    thread_id: str
    approved: bool


def chatbot_headers():
    return {
        "X-API-Key": settings.CHATBOT_ADMIN_API_KEY,
        "Accept": "application/json",
    }


def chatbot_url(path: str):
    return f"{settings.CHATBOT_API_URL.rstrip('/')}/{path.lstrip('/')}"


async def proxy_json(method: str, path: str, **kwargs):
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.request(
                method,
                chatbot_url(path),
                headers=chatbot_headers(),
                **kwargs,
            )

        if response.status_code >= 400:
            try:
                detail = response.json().get(
                    "detail", "Chatbot request failed."
                )
            except ValueError:
                detail = "Chatbot request failed."

            raise HTTPException(
                status_code=response.status_code,
                detail=detail,
            )

        if response.status_code == 204:
            return Response(status_code=204)

        return response.json()

    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Chatbot service unavailable.",
        )


async def proxy_stream(path: str, payload: dict):
    async def stream_response():
        try:
            async with httpx.AsyncClient(timeout=None) as client:
                async with client.stream(
                    "POST",
                    chatbot_url(path),
                    json=payload,
                    headers={
                        **chatbot_headers(),
                        "Accept": "text/event-stream",
                        "Content-Type": "application/json",
                    },
                ) as response:

                    if response.status_code != 200:
                        body = await response.aread()

                        try:
                            data = json.loads(body)
                            detail = data.get(
                                "detail", "Chatbot request failed."
                            )
                        except (ValueError, AttributeError):
                            detail = "Chatbot request failed."

                        yield (
                            f"data: {json.dumps({'type': 'error', 'message': str(detail)})}\n\n"
                        )
                        return

                    async for chunk in response.aiter_bytes():
                        yield chunk

        except httpx.RequestError:
            yield (
                'data: {"type":"error",'
                '"message":"Chatbot service unavailable."}\n\n'
            )

    return StreamingResponse(
        stream_response(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/stream")
async def chat_stream(
    req: ChatRequest,
    admin: dict = Depends(get_current_admin),
):
    return await proxy_stream(
        "/chat/stream",
        req.model_dump(),
    )


@router.post("/approve/stream")
async def approve_stream(
    req: ApprovalRequest,
    admin: dict = Depends(get_current_admin),
):
    return await proxy_stream(
        "/chat/approve/stream",
        req.model_dump(),
    )


@router.get("/history/{thread_id}")
async def get_chat_history(
    thread_id: str,
    admin: dict = Depends(get_current_admin),
):
    encoded_id = quote(thread_id, safe="")

    return await proxy_json(
        "GET",
        f"/history/{encoded_id}",
    )


@router.get("/threads")
async def get_chat_threads(
    limit: int = Query(20, ge=1, le=100),
    admin: dict = Depends(get_current_admin),
):
    return await proxy_json(
        "GET",
        "/threads",
        params={"limit": limit},
    )


@router.delete("/threads/{thread_id}", status_code=204)
async def delete_chat_thread(
    thread_id: str,
    admin: dict = Depends(get_current_admin),
):
    encoded_id = quote(thread_id, safe="")

    return await proxy_json(
        "DELETE",
        f"/threads/{encoded_id}",
    )
