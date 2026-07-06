from rest_framework import serializers
from enrollment.models import Enrollment

class EnrolledStudentCoursesSerializers(serializers.ModelSerializer):
    course_id = serializers.IntegerField(source="course.id", read_only=True)
    course_code = serializers.CharField(source="course.course_code", read_only=True)
    title = serializers.CharField(source="course.title", read_only=True)
    credit_hours = serializers.IntegerField(source="course.credit_hours", read_only=True)
    semester = serializers.IntegerField(source="course.semester", read_only=True)
    teacher = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = (
            "course_id",
            "course_code",
            "title",
            "credit_hours",
            "semester",
            "teacher",
            "status", 
        )

    def get_teacher(self, obj):
        # Safely navigate potential Null values for teachers
        if obj.course and obj.course.teacher and obj.course.teacher.user:
            return obj.course.teacher.user.get_full_name()
        return "No Teacher Assigned"