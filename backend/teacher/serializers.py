from django.db import transaction
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from teacher.models import TeacherProfile
from authentications.models import User
from department.models import Department


class TeacherRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(write_only=True)

    # write_only — these live on TeacherProfile, not User
    employee_id = serializers.CharField(
        write_only=True,
        validators=[UniqueValidator(queryset=TeacherProfile.objects.all())]
    )
    department_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        queryset=Department.objects.all(),
        source="department"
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
            "department_id",
        ]
        extra_kwargs = {
            "username": {"validators": [UniqueValidator(queryset=User.objects.all())]},
            "email":    {"validators": [UniqueValidator(queryset=User.objects.all())]},
        }

    def create(self, validated_data):
        employee_id = validated_data.pop("employee_id")
        department  = validated_data.pop("department")   # PrimaryKeyRelatedField resolves to object

        with transaction.atomic():
            user = User.objects.create_user(
                **validated_data,
                role=User.Role.TEACHER
            )
            profile, _ = TeacherProfile.objects.get_or_create(
                user=user,
                defaults={"employee_id": employee_id, "department": department},
            )

            profile.employee_id = employee_id
            profile.department = department
            profile.save(update_fields=["employee_id", "department"])

        return user

    def to_representation(self, instance):
        return {
            "id":       instance.id,
            "username": instance.username,
            "email":    instance.email,
            "role":     instance.role,
            "message":  "Teacher registration completed successfully.",
        }


class TeacherProfileSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)

    class Meta:
        model = TeacherProfile
        fields = ["employee_id", "department_name", "designation", "joining_date"]