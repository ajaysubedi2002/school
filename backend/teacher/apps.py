from django.apps import AppConfig


class TeacherConfig(AppConfig):
    name = 'teacher'

    def ready(self):
        from . import signals  # noqa: F401
