from django.db import transaction
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from student.models import StudentProfile
from authentications.models import User
from department.models import Department

class StudentRegistrationSerializer(serializers.Serializer):
    # User Account Fields
    username = serializers.CharField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    email = serializers.EmailField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone_number = serializers.CharField(required=False, allow_blank=True)

    # Student Profile Fields (Marked write_only because they live in a separate table)
    roll_number = serializers.CharField(
        write_only=True,
        validators=[UniqueValidator(queryset=StudentProfile.objects.all())]
    )
    semester = serializers.IntegerField(write_only=True)
    department_id = serializers.PrimaryKeyRelatedField(
        write_only=True,
        queryset=Department.objects.all(),
        source="department" # Maps department_id seamlessly to a Department instance
    )

    def create(self, validated_data):
        # Extract profile specific fields
        roll_number = validated_data.pop("roll_number")
        semester = validated_data.pop("semester")
        department = validated_data.pop("department") # This is now a Department object

        # Use an atomic transaction block: if anything fails inside, database rolls back completely
        with transaction.atomic():
            # 1. Create the User Account
            user = User.objects.create_user(
                username=validated_data.get("username"),
                email=validated_data.get("email"),
                password=validated_data.get("password"),
                first_name=validated_data.get("first_name", ""),
                last_name=validated_data.get("last_name", ""),
                phone_number=validated_data.get("phone_number", ""),
                role=User.Role.STUDENT
            )

            # 2. Create the attached Student Profile
            StudentProfile.objects.create(
                user=user,
                roll_number=roll_number,
                semester=semester,
                department=department
            )

        # Return the user object. DRF will only serialize the read fields (id, username, email)
        return user

    def to_representation(self, instance):
        """
        Optional: Customizes exactly what the client receives upon successful registration.
        """
        return {
            "id": instance.id,
            "username": instance.username,
            "email": instance.email,
            "role": instance.role,
            "message": "Student registration completed successfully."
        }