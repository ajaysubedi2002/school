from rest_framework import generics
from .models import CourseContent
from .serializers import CourseContentSerializer
from authentications.models import TeacherProfile


class CourseContentDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer



class CourseContentListCreateView(
    generics.ListCreateAPIView
):
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer

    def perform_create(self, serializer):
        teacher = TeacherProfile.objects.first()
        serializer.save(uploaded_by=teacher)