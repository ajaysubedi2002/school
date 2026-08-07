from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import User
from .serializers import UserSerializer, CustomTokenObtainPairSerializer
from .permissions import IsAdmin
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import (IsAuthenticated)
from rest_framework_simplejwt.tokens import (RefreshToken)
from rest_framework_simplejwt.views import TokenObtainPairView


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class MeAPIView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        user = self.request.user
        
        # Optimize queries depending on who is logged in
        if user.role == "TEACHER":
            return User.objects.select_related('teacher_profile__department').get(id=user.id)
        elif user.role == "STUDENT":
            return User.objects.select_related('student_profile__department', 'student_profile__faculty').get(id=user.id)
            
        return user

class UserListAPIView(
    generics.ListAPIView
):

    queryset = User.objects.all()
    serializer_class = UserSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]

class UserDetailAPIView(
    generics.RetrieveAPIView
):

    queryset = User.objects.all()

    serializer_class = UserSerializer

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]

# logout 
class LogoutAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        try:

            refresh_token = request.data[
                "refresh"
            ]

            token = RefreshToken(
                refresh_token
            )

            token.blacklist()

            return Response(
                {
                    "message":
                    "Logged out successfully"
                }
            )

        except Exception:

            return Response(
                {
                    "error":
                    "Invalid token"
                },
                status=status.HTTP_400_BAD_REQUEST
            )