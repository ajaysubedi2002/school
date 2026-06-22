from django.urls import path
from .views import TeacherRegistrationView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

urlpatterns = [



    path(
        "register/teacher/",
        TeacherRegistrationView.as_view()
    ),

  
]