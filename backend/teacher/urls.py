from django.urls import path
from .views import (
    CourseContentListCreateView,
    CourseContentDetailView,
)

urlpatterns = [
    # Full Path: /api/courses/
    path('courses/', CourseContentListCreateView.as_view(), name='course-list-create'),
    
    # Full Path: /api/courses/<id>/
    path('courses/<int:pk>/', CourseContentDetailView.as_view(), name='course-detail'),
]