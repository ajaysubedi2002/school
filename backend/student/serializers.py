from django.db import transaction
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from student.models import StudentProfile
from authentications.models import User
from department.models import Department

class StudentRegistrationSerializer(serializers.Serializer):
    # User Account Details
    username = serializers.CharField(required = True)
    email = serializers.EmailField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone_number = serializers.CharField(required=False, allow_blank=True)

    # Dynamic Field Context Mapping 
    class_input = serializers.CharField(write_only=True)
    semester = serializers.IntegerField(write_only=True)

    def create(self, validated_data):
        semester = validated_data.pop("semester")
        class_input = validated_data.pop("class_input").strip()

        with transaction.atomic():
            # Look up Department based on exact text string (case-insensitive)
            try:
                department = Department.objects.get(name__iexact=class_input)
                mapped_faculty = department.faculty
            except Department.DoesNotExist:
                # Fallback: Check if user typed a partial match (e.g., "Computer")
                department = Department.objects.filter(name__icontains=class_input).first()
                
                if not department:
                    raise serializers.ValidationError(
                        {"class_input": f"Could not match '{class_input}' to any Department in our records."}
                    )
                mapped_faculty = department.faculty

            # Create User instance
            user = User.objects.create_user(
                username=validated_data.get("username"),
                email=validated_data.get("email"),
                password=validated_data.get("password"),
                first_name=validated_data.get("first_name", ""),
                last_name=validated_data.get("last_name", ""),
                phone_number=validated_data.get("phone_number", ""),
                role=User.Role.STUDENT
            )

            # Auto-build Roll Number based on Department code metadata
            last_student = StudentProfile.objects.filter(department=department).order_by('id').last()
            next_id = (last_student.id + 1) if last_student else 1
            auto_roll_number = f"{department.code}-2026-{next_id:04d}"

            # Instantiation with completely mapped entries
            student_profile = StudentProfile.objects.create(
                user=user,
                roll_number=auto_roll_number,
                semester=semester,
                department=department,      
                faculty=mapped_faculty       
            )

            user.student_profile = student_profile

        return user

    def to_representation(self, instance):
        profile = getattr(instance, 'student_profile', None)
        
        return {
            "id": instance.id,
            "username": instance.username,
            "email": instance.email,
            "role": instance.role,
            "roll_number": profile.roll_number if profile else None,
            "department": profile.department.name if profile and profile.department else None,
            "faculty": profile.faculty.name if profile and profile.faculty else None,
            "message": "Student registration completed successfully with automatic profile mapping."
        }



class StudentProfileSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    faculty_name = serializers.CharField(source="faculty.name", read_only=True)

    class Meta:
        model = StudentProfile
        fields = ["roll_number", "semester", "department_name", "faculty_name"]