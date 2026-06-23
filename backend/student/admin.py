from django.contrib import admin
from .models import StudentProfile

@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    # This lets you view the auto-assigned fields in rows inside the Django admin dashboard
    list_display = ('roll_number', 'user', 'department', 'faculty', 'semester')
    search_fields = ('roll_number', 'user__username', 'department__name')