from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = (
        'id', 'username', 'email', 'first_name', 'last_name',
        'role', 'phone_number', 'is_active', 'is_staff', 'is_superuser',
        'date_joined', 'last_login'
    )

    list_filter = ('role', 'is_active', 'is_staff', 'is_superuser')

    search_fields = ('username', 'email', 'first_name', 'last_name', 'phone_number')

    ordering = ('-date_joined',)

    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {
            'fields': ('role', 'phone_number')
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Custom Fields', {
            'fields': ('role', 'phone_number')
        }),
    )

    readonly_fields = ('date_joined', 'last_login')