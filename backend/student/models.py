# from django.db import models
# from authentications.models import User
# from department.models import  Department

# class StudentProfile(models.Model):

#     user = models.OneToOneField(
#         User,
#         on_delete=models.CASCADE,
#         related_name="profile"
#     )

#     roll_number = models.CharField(
#         max_length=50,
#         unique=True
#     )

#     department = models.ForeignKey(
#         Department,
#         on_delete=models.SET_NULL,
#         null=True,
#         related_name="students"
#     )

#     semester = models.PositiveIntegerField(
#         default=1
#     )

#     admission_date = models.DateField(
#         null=True,
#         blank=True
#     )

#     def __str__(self):
#         return self.roll_number



# student/models.py
from django.db import models
from django.contrib.auth import get_user_model
from department.models import Department, Faculty

User = get_user_model()

class StudentProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )
    roll_number = models.CharField(
        max_length=50,
        unique=True
    )
    department = models.ForeignKey(
        Department,
        on_delete=models.SET_NULL,
        null=True,
        related_name="students"
    )
    # The self-assigned field based on department lookup
    faculty = models.ForeignKey(
        Faculty,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students"
    )
    semester = models.PositiveIntegerField(
        default=1
    )
    admission_date = models.DateField(
        null=True,
        blank=True
    )

    def __str__(self):
        return self.roll_number