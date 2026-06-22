from rest_framework import serializers
from student.models import StudentProfile
from teacher.models import TeacherProfile
from authentications.models import User


class TeacherRegistrationSerializer(serializers.ModelSerializer):

    employee_id = serializers.CharField()
    department_id = serializers.IntegerField()

    password = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "phone_number",
            "employee_id",
            "department_id"
        ]

    def create(self, validated_data):

        employee_id = validated_data.pop("employee_id")
        department_id = validated_data.pop("department_id")

        user = User.objects.create_user(
            **validated_data,
            role=User.Role.TEACHER
        )

        TeacherProfile.objects.create(
            user=user,
            employee_id=employee_id,
            department_id=department_id
        )

        return user