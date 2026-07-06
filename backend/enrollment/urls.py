from django.urls import path
from .views import EnrolledStudentCourses 

urlpatterns = [
    path('enrollment/courses/', EnrolledStudentCourses.as_view(), name='student-enrolled-courses'),
]