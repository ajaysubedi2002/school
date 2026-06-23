from django.contrib import admin
from teacher.models import TeacherProfile
@admin.register(TeacherProfile)
class TeacherProfileAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'employee_id', 'get_full_name', 'get_email',
        'department', 'designation', 'joining_date'
    )
    list_filter = ('department', 'designation')
    search_fields = (
        'employee_id', 'user__username', 'user__email',
        'user__first_name', 'user__last_name', 'designation'
    )
    ordering = ('employee_id',)
    autocomplete_fields = ('user', 'department')

    fieldsets = (
        ('User Account', {
            'fields': ('user',)
        }),
        ('Professional Info', {
            'fields': ('employee_id', 'department', 'designation', 'joining_date')
        }),
    )

    @admin.display(description='Full Name')
    def get_full_name(self, obj):
        return obj.user.get_full_name()

    @admin.display(description='Email')
    def get_email(self, obj):
        return obj.user.email