from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.db import transaction

from .models import TeacherProfile, StudentProfile
from .serializers import UserSerializer, TeacherProfileSerializer, StudentProfileSerializer

class ProfileAPIView(APIView):
    # This replaces @login_required. DRF will handle authentication automatically.
    permission_classes = [IsAuthenticated]

    def get_profile_and_serializer_class(self, user):
        """
        Helper method to get the correct profile instance and its corresponding serializer.
        """
        if user.role == user.Role.TEACHER:
            profile, _ = TeacherProfile.objects.get_or_create(user=user)
            return profile, TeacherProfileSerializer
        elif user.role == user.Role.STUDENT:
            profile, _ = StudentProfile.objects.get_or_create(user=user)
            return profile, StudentProfileSerializer
        return None, None

    def get(self, request):
        """
        GET /api/profile/
        Fetches and returns the user's base info and role-specific profile data.
        """
        user = request.user
        user_serializer = UserSerializer(user)
        
        profile, ProfileSerializerClass = self.get_profile_and_serializer_class(user)
        
        response_data = {
            'user': user_serializer.data,
            'role': user.role,
            'profile': None
        }

        if profile and ProfileSerializerClass:
            profile_serializer = ProfileSerializerClass(profile)
            response_data['profile'] = profile_serializer.data

        return Response(response_data, status=status.HTTP_200_OK)

    def put(self, request):
        """
        PUT /api/profile/
        Handles updating both User and role-specific Profile data simultaneously.
        """
        user = request.user
        profile, ProfileSerializerClass = self.get_profile_and_serializer_class(user)

        # 1. Extract split data from the React JSON request payload
        user_data = request.data.get('user', {})
        profile_data = request.data.get('profile', {})

        # 2. Instantiate serializers with the incoming data
        user_serializer = UserSerializer(user, data=user_data, partial=True)
        
        profile_serializer = None
        if ProfileSerializerClass and profile:
            profile_serializer = ProfileSerializerClass(profile, data=profile_data, partial=True)

        # 3. Validate both data structures before saving anything
        is_user_valid = user_serializer.is_valid()
        is_profile_valid = profile_serializer.is_valid() if profile_serializer else True

        if is_user_valid and is_profile_valid:
            # Replaces with transaction.atomic() from your original code
            with transaction.atomic():
                user_serializer.save()
                if profile_serializer:
                    profile_serializer.save()
            
            return Response({
                "message": "Your profile has been updated successfully!",
                "user": user_serializer.data,
                "profile": profile_serializer.data if profile_serializer else None
            }, status=status.HTTP_200_OK)
        
        # 4. Return errors in an organized JSON object for React to consume
        errors = {}
        if not is_user_valid:
            errors['user'] = user_serializer.errors
        if not is_profile_valid:
            errors['profile'] = profile_serializer.errors

        return Response(errors, status=status.HTTP_400_BAD_REQUEST)