from django.urls import path

from .views import (
    MeAPIView,
    UserListAPIView,
    UserDetailAPIView,
    LogoutAPIView
)

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

urlpatterns = [

    path(
        "login/",
        TokenObtainPairView.as_view()
    ),

    path(
        "refresh/",
        TokenRefreshView.as_view()
    ),

    path(
        "logout/",
        LogoutAPIView.as_view()
    ),

    path(
        "me/",
        MeAPIView.as_view()
    ),

    path(
        "users/",
        UserListAPIView.as_view()
    ),

    path(
        "users/<int:pk>/",
        UserDetailAPIView.as_view()
    ),
]