from django.shortcuts import render
from rest_framework import generics
from student.serializers import    StudentRegistrationSerializer


# Create your views here.
class StudentRegistrationView(
    generics.CreateAPIView
):

    serializer_class = (
        StudentRegistrationSerializer
    )

