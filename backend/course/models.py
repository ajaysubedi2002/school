from django.db import models
from django.core.exceptions import ValidationError
from department.models import Department
from teacher.models import TeacherProfile


def validate_pdf(value):
    """Reject uploads that are not PDF files."""
    if not value.name.lower().endswith(".pdf"):
        raise ValidationError("Only PDF files are allowed.")
    if value.size > 50 * 1024 * 1024:  # 50 MB limit
        raise ValidationError("File size must not exceed 50 MB.")
        
class Course(models.Model):

    class SemesterChoices(models.IntegerChoices):
        SEM1 = 1, "Semester 1"
        SEM2 = 2, "Semester 2"
        SEM3 = 3, "Semester 3"
        SEM4 = 4, "Semester 4"
        SEM5 = 5, "Semester 5"
        SEM6 = 6, "Semester 6"
        SEM7 = 7, "Semester 7"
        SEM8 = 8, "Semester 8"

    course_code = models.CharField(
        max_length=20,
        unique=True
    )

    title = models.CharField(
        max_length=255
    )

    description = models.TextField(
        blank=True
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name="courses"
    )

    semester = models.IntegerField(
        choices=SemesterChoices.choices
    )

    credit_hours = models.PositiveIntegerField(
        default=3
    )

    teacher = models.ForeignKey(
        TeacherProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.course_code} - {self.title}"
    
class CourseContent(models.Model):

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="materials"
    )

    title = models.CharField(
        max_length=255
    )

    description = models.TextField(
        blank=True
    )

    file = models.FileField(
        upload_to="course_materials/",
        validators=[validate_pdf],
    )

    uploaded_by = models.ForeignKey(
        TeacherProfile,
        on_delete=models.SET_NULL,
        null=True
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )

    @property
    def file_url(self):
        """Return the public object URL for this file."""
        if self.file:
            return self.file.url
        return None

    def __str__(self):
        return self.title