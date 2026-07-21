
from django.urls import path, include

urlpatterns = [
    path('', include('teacher.urls')),
    path('', include('authentications.urls')),
    path('', include('student.urls')),
    path('', include('department.urls')),
    path('', include('course.urls')),
    path('', include('enrollment.urls')),
    path('',include('chatbot.urls'))

]

