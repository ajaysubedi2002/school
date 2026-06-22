from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from teacher.serializers import   TeacherRegistrationSerializer
from authentications.permissions import IsAdmin


class TeacherRegistrationView(
    generics.CreateAPIView
):

    serializer_class = (
        TeacherRegistrationSerializer
    )

    permission_classes = [
        IsAuthenticated,
        IsAdmin
    ]