import logging

from celery.result import AsyncResult
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ChatMessage, ChatSession
from .serializers import ChatRequestSerializer, ChatSessionSerializer
from .task import generate_chat_response

logger = logging.getLogger(__name__)


class ChatAPIView(APIView):
    """POST /api/chat/
    Body: { "message": str, "session_id"?: uuid }
    Response 202: { "session_id": uuid, "task_id": str }

    Dispatches the LLM call to a Celery worker so the HTTP request
    returns immediately. Poll /api/chat/status/<task_id>/ for the reply.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user_message = serializer.validated_data["message"]
        session_id = serializer.validated_data.get("session_id")

        if session_id:
            session, _ = ChatSession.objects.get_or_create(id=session_id)
        else:
            session = ChatSession.objects.create(title=user_message[:50])

        ChatMessage.objects.create(session=session, role="user", content=user_message)

        task = generate_chat_response.delay(str(session.id), user_message)
        logger.info("Dispatched chat task %s for session %s", task.id, session.id)

        return Response(
            {"session_id": str(session.id), "task_id": task.id},
            status=status.HTTP_202_ACCEPTED,
        )


class ChatStatusAPIView(APIView):
    """GET /api/chat/status/<task_id>/
    Response: { "status": "pending"|"processing"|"done"|"failed", "reply"?: str }

    Poll until status is "done" or "failed".
    On the first "done" response the assistant message is persisted to the session.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        result = AsyncResult(task_id)

        if result.state == "PENDING":
            return Response({"status": "pending"})

        if result.state == "STARTED":
            return Response({"status": "processing"})

        if result.state == "SUCCESS":
            data = result.result  # {"session_id": str, "reply": str}
            session_id = data["session_id"]
            reply = data["reply"]

            # Persist the assistant message exactly once.
            try:
                session = ChatSession.objects.get(id=session_id)
                ChatMessage.objects.get_or_create(
                    session=session,
                    role="assistant",
                    content=reply,
                )
            except ChatSession.DoesNotExist:
                logger.warning("Session %s not found when persisting reply", session_id)

            return Response({"status": "done", "reply": reply})

        if result.state in ("FAILURE", "REVOKED"):
            logger.error("Chat task %s failed: %s", task_id, result.result)
            return Response(
                {"status": "failed", "detail": "The chatbot model is unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # RETRY or any other intermediate state
        return Response({"status": "processing"})


class ChatSessionDetailAPIView(APIView):
    """GET /api/sessions/<uuid:session_id>/ -> full message history."""

    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id)
        except ChatSession.DoesNotExist:
            return Response(
                {"detail": "Session not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(ChatSessionSerializer(session).data)


class ChatSessionListAPIView(APIView):
    """GET /api/sessions/ -> list of sessions (no messages, for sidebar)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = ChatSession.objects.order_by("-created_at")
        data = [
            {"id": str(s.id), "title": s.title, "created_at": s.created_at}
            for s in sessions
        ]
        return Response(data)
