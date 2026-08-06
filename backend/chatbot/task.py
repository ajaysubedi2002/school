import logging

from celery import shared_task

from .agent import generate_response

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def generate_chat_response(self, session_id: str, user_message: str) -> dict:
    """Call the LLM and return both session_id and the reply.

    Returning a dict (instead of just the reply string) lets ChatStatusAPIView
    retrieve the session_id so it can persist the assistant message exactly once.
    """
    try:
        reply = generate_response(thread_id=session_id, user_message=user_message)
        return {"session_id": session_id, "reply": reply}
    except Exception as exc:
        logger.warning(
            "Chat task failed (attempt %s): %s", self.request.retries + 1, exc
        )
        raise self.retry(exc=exc, countdown=5)
