"""Gemini API client with per-user chat session management."""

from __future__ import annotations

import asyncio
import threading
from collections import OrderedDict
from typing import AsyncGenerator

import google.generativeai as genai


class GeminiClient:
    """Wrapper around Gemini chat model with bounded LRU sessions."""

    def __init__(self, api_key: str, max_chat_sessions: int = 1000) -> None:
        """Configure Gemini model and initialize chat session cache."""

        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(
            model_name="gemini-2.0-flash",
            generation_config={
                "temperature": 0.7,
                "max_output_tokens": 1024,
            },
        )
        self.max_chat_sessions = max_chat_sessions
        self.chat_sessions: OrderedDict[str, object] = OrderedDict()
        self._lock = threading.Lock()

    def get_or_create_session(self, user_id: str) -> tuple[object, bool]:
        """Return chat session and flag indicating whether it is newly created."""

        with self._lock:
            if user_id in self.chat_sessions:
                session = self.chat_sessions.pop(user_id)
                self.chat_sessions[user_id] = session
                return session, False

            session = self.model.start_chat(history=[])
            self.chat_sessions[user_id] = session
            while len(self.chat_sessions) > self.max_chat_sessions:
                self.chat_sessions.popitem(last=False)
            return session, True

    async def chat(self, user_id: str, message: str, system_context: str) -> str:
        """Send non-stream chat request and return text response."""

        session, is_new_session = self.get_or_create_session(user_id)
        full_message = f"{system_context}\n\n{message}" if is_new_session else message
        response = await asyncio.to_thread(session.send_message, full_message)
        return getattr(response, "text", "") or ""

    async def stream_chat(
        self, user_id: str, message: str, system_context: str
    ) -> AsyncGenerator[str, None]:
        """Send streaming chat request and yield incremental text chunks."""

        session, is_new_session = self.get_or_create_session(user_id)
        full_message = f"{system_context}\n\n{message}" if is_new_session else message
        chunks = await asyncio.to_thread(
            lambda: list(session.send_message(full_message, stream=True))
        )
        for chunk in chunks:
            text = getattr(chunk, "text", "") or ""
            if text:
                yield text

    def reset_session(self, user_id: str) -> None:
        """Reset user chat session."""

        with self._lock:
            self.chat_sessions.pop(user_id, None)
