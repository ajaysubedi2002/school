# from django import forms
# from .models import User, TeacherProfile, StudentProfile

# # Base User Form
# class UserUpdateForm(forms.ModelForm):
#     class Meta:
#         model = User
#         fields = ['first_name', 'last_name', 'email', 'phone_number']

# # Teacher Specific Form
# class TeacherProfileForm(forms.ModelForm):
#     class Meta:
#         model = TeacherProfile
#         fields = ['employee_id', 'department']

# # Student Specific Form
# class StudentProfileForm(forms.ModelForm):
#     class Meta:
#         model = StudentProfile
#         fields = ['roll_number', 'grade_level']