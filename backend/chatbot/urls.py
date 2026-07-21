from django.urls import path

from .views import ChatAPIView, ChatSessionDetailAPIView, ChatSessionListAPIView

urlpatterns = [
    path("chat/", ChatAPIView.as_view(), name="chat"),
    path("sessions/", ChatSessionListAPIView.as_view(), name="session-list"),
    path("sessions/<uuid:session_id>/", ChatSessionDetailAPIView.as_view(), name="session-detail"),
]
