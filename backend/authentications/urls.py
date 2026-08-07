from django.urls import path

from .views import (
    MeAPIView,
    UserListAPIView,
    UserDetailAPIView,
    LogoutAPIView,
    CustomTokenObtainPairView,
)

from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [

    path(
        "login/",
        CustomTokenObtainPairView.as_view()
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