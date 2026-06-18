from django.urls import path
from .views import (
    CourseContentListCreateView,
    CourseContentDetailView,
)

urlpatterns = [
    path('courses/', CourseContentListCreateView.as_view(), name='course-list-create'),    
    path('courses/<int:pk>/', CourseContentDetailView.as_view(), name='course-detail'),
]