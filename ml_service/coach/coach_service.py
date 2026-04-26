"""Service layer orchestrating prompt creation and Gemini chat calls."""

from __future__ import annotations

from ml_service.coach.gemini_client import GeminiClient
from ml_service.coach.prompt_builder import build_system_prompt
from ml_service.schemas import UserContext


class CoachService:
    """Orchestrator for context-aware AI coaching responses."""

    def __init__(self, client: GeminiClient) -> None:
        """Initialize coach service with configured Gemini client."""

        self.client = client

    async def chat(self, user_id: str, message: str, user_context: UserContext) -> str:
        """Return non-stream coach response for a user message."""

        system_prompt = build_system_prompt(user_context)
        return await self.client.chat(
            user_id=user_id,
            message=message,
            system_context=system_prompt,
        )

    async def stream_chat(self, user_id: str, message: str, user_context: UserContext):
        """Yield streaming coach response chunks for SSE endpoint."""

        system_prompt = build_system_prompt(user_context)
        async for chunk in self.client.stream_chat(
            user_id=user_id,
            message=message,
            system_context=system_prompt,
        ):
            yield chunk

    def reset_session(self, user_id: str) -> None:
        """Reset conversation context for a specific user."""

        self.client.reset_session(user_id)
