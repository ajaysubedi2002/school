from django.urls import path
from .views import ProfileAPIView

urlpatterns = [
    # Full Path: /api/profile/
    path('profile/', ProfileAPIView.as_view(), name='profile-api'),
]