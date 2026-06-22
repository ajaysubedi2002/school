from django.contrib import admin
from .models import Faculty, Department

@admin.register(Faculty)
class FacultyAdmin(admin.ModelAdmin):
    # Added 'id' as the first column
    list_display = ('id', 'name', 'code', 'created_at')
    search_fields = ('name', 'code')
    list_filter = ('created_at',)
    ordering = ('name',)


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    # Added 'id' as the first column
    list_display = ('id', 'name', 'code', 'faculty')
    
    # You can now search by exact department ID as well
    search_fields = ('id', 'name', 'code', 'faculty__name', 'faculty__code')
    list_filter = ('faculty',)
    ordering = ('faculty', 'name')