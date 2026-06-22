from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

# # 1. Inline configurations so profiles can be edited directly inside the User page
# class TeacherProfileInline(admin.StackedInline):
#     model = TeacherProfile
#     can_delete = False
#     verbose_name_plural = 'Teacher Profile Details'

# class StudentProfileInline(admin.StackedInline):
#     model = StudentProfile
#     can_delete = False
#     verbose_name_plural = 'Student Profile Details'

# # 2. Custom UserAdmin configuration
# class CustomUserAdmin(UserAdmin):
#     # Add your custom fields (role, phone_number) to the admin forms
#     fieldsets = UserAdmin.fieldsets + (
#         ('Custom Role & Contact Info', {
#             'fields': ('role', 'phone_number'),
#         }),
#     )
    
#     # Add custom fields to the user creation form (used when adding a user via admin)
#     add_fieldsets = UserAdmin.add_fieldsets + (
#         ('Custom Role & Contact Info', {
#             'fields': ('role', 'phone_number'),
#         }),
#     )

#     # Columns that will appear in the main User list view
#     list_display = ('username', 'email', 'first_name', 'last_name', 'role', 'is_staff')
#     list_filter = ('role', 'is_staff', 'is_superuser', 'is_active')

#     # This magic function automatically attaches the correct inline profile 
#     # based on the user's role when you open their edit page
#     def get_inline_instances(self, request, obj=None):
#         if not obj:
#             return list()
#         if obj.role == User.Role.TEACHER:
#             return [TeacherProfileInline(self.model, self.admin_site)]
#         if obj.role == User.Role.STUDENT:
#             return [StudentProfileInline(self.model, self.admin_site)]
#         return list()

# # 3. Register your models with the admin site
admin.site.register(User)
# admin.site.register(TeacherProfile)
# admin.site.register(StudentProfile)