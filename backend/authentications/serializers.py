from rest_framework import serializers
from .models import User
from teacher.serializers import TeacherProfileSerializer
from student.serializers import StudentProfileSerializer
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = User.USERNAME_FIELD  # explicitly use 'email'

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Embed useful claims so the frontend doesn't need a separate /me call
        token["role"] = user.role
        token["email"] = user.email
        return token


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "role",
            "password",  
        ]
        extra_kwargs = {
            "password": {"write_only": True},
        }

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

    def to_representation(self, instance):
        """
        Dynamically injects profile data based on user role
        """
        # Get the standard user fields representation
        representation = super().to_representation(instance)
        
        # Check roles using your User.Role choices (adjust strings to match your choice constants)
        if instance.role == "TEACHER" or getattr(instance, 'role', None) == User.Role.TEACHER:
            profile = getattr(instance, 'teacher_profile', None)
            if profile:
                representation['profile'] = TeacherProfileSerializer(profile).data
            else:
                representation['profile'] = None

        elif instance.role == "STUDENT" or getattr(instance, 'role', None) == User.Role.STUDENT:
            profile = getattr(instance, 'student_profile', None)
            if profile:
                representation['profile'] = StudentProfileSerializer(profile).data
            else:
                representation['profile'] = None
                
        return representation