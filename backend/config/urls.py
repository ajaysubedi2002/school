"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views.
"""


from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Prefix BOTH apps with api/ so they share the same base domain structure
    path('api/', include('teacher.urls')),
    path('api/', include('authentications.urls')), 
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )