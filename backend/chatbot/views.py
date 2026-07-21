import logging

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .agent import generate_response
from .models import ChatMessage, ChatSession
from .serializers import ChatRequestSerializer, ChatSessionSerializer

logger = logging.getLogger(__name__)


class ChatAPIView(APIView):
    """POST { "message": str, "session_id"?: uuid }
    -> { "session_id": uuid, "reply": str }"""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_message = serializer.validated_data["message"]
        session_id = serializer.validated_data.get("session_id")

        if session_id:
            session, _ = ChatSession.objects.get_or_create(id=session_id)
        else:
            title = user_message[:50]
            session = ChatSession.objects.create(title=title)

        ChatMessage.objects.create(session=session, role="user", content=user_message)

        try:
            reply = generate_response(thread_id=session.id, user_message=user_message)
        except Exception:
            logger.exception("Ollama/LangGraph call failed")
            return Response(
                {"detail": "The chatbot model is unavailable. Is Ollama running?"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        ChatMessage.objects.create(session=session, role="assistant", content=reply)

        return Response(
            {"session_id": str(session.id), "reply": reply},
            status=status.HTTP_200_OK,
        )


class ChatSessionDetailAPIView(APIView):
    """GET /api/sessions/<uuid:session_id>/ -> full message history."""

    permission_classes = [IsAuthenticated]

    def get(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id)
        except ChatSession.DoesNotExist:
            return Response({"detail": "Session not found."}, status=status.HTTP_404_NOT_FOUND)

        return Response(ChatSessionSerializer(session).data)


class ChatSessionListAPIView(APIView):
    """GET /api/sessions/ -> list of sessions (no messages, for a sidebar list)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = ChatSession.objects.order_by("-created_at")
        data = [
            {"id": str(s.id), "title": s.title, "created_at": s.created_at}
            for s in sessions
        ]
        return Response(data)
