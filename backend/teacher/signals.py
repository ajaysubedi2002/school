from django.db.models.signals import post_save
from django.dispatch import receiver

from authentications.models import User

from .models import TeacherProfile


@receiver(post_save, sender=User)
def create_teacher_profile(sender, instance, created, **kwargs):
    if not created or instance.role != User.Role.TEACHER:
        return

    TeacherProfile.objects.get_or_create(
        user=instance,
        defaults={"employee_id": f"EMP-{instance.id}"},
    )