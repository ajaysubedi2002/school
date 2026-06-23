# from django.contrib.auth.models import AbstractUser
# from django.db import models


# class User(AbstractUser):

#     class Role(models.TextChoices):
#         ADMIN = "ADMIN", "Admin"
#         TEACHER = "TEACHER", "Teacher"
#         STUDENT = "STUDENT", "Student"

#     role = models.CharField(
#         max_length=20,
#         choices=Role.choices,
#         default=Role.STUDENT
#     )

#     phone_number = models.CharField(
#         max_length=20,
#         blank=True,
#         null=True
#     )

#     def __str__(self):
#         return self.username

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("The Email field must be set")
        email = self.normalize_email(email)
        extra_fields.setdefault("is_active", True)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):

    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        TEACHER = "TEACHER", "Teacher"
        STUDENT = "STUDENT", "Student"


    # Makes email unique and required
    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT
    )

    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    # Sets email as the primary login identifier
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email
