from django.urls import path
from .views import (
    CourseListCreateView, 
    CourseContentUploadView, 
    CourseContentDetailView,
    CourseContentListCreateView
)

urlpatterns = [
    path('courses/', CourseListCreateView.as_view(), name='course-list-create'),
    path('courses/content/', CourseContentUploadView.as_view(), name='course-content-upload'),
    path('courses/content/list', CourseContentListCreateView.as_view(), name='course-content-list'),
    path('courses/content/<int:pk>/', CourseContentDetailView.as_view(), name='course-content-detail'),
]