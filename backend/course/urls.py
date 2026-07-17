from django.urls import path
from .views import (
    CourseListCreateView, 
    CourseDetailView,
    CourseContentUploadView, 
    CourseContentDetailView,
    CourseContentListCreateView,
    CourseContentByCourseView,
)

urlpatterns = [
    path('courses/', CourseListCreateView.as_view(), name='course-list-create'),
    path('courses/<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('courses/content/', CourseContentUploadView.as_view(), name='course-content-upload'),
    path('courses/content/list', CourseContentListCreateView.as_view(), name='course-content-list'),
    path('courses/<int:course_id>/content/', CourseContentByCourseView.as_view(), name='course-content-by-course'),
    path('courses/content/<int:pk>/', CourseContentDetailView.as_view(), name='course-content-detail'),
]