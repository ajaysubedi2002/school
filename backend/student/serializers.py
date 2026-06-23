# from django.db import transaction
# from rest_framework import serializers
# from rest_framework.validators import UniqueValidator
# from student.models import StudentProfile
# from authentications.models import User
# from department.models import Department

# class StudentRegistrationSerializer(serializers.Serializer):
#     # User Account Fields
#     username = serializers.CharField(
#         validators=[UniqueValidator(queryset=User.objects.all())]
#     )
#     email = serializers.EmailField(
#         validators=[UniqueValidator(queryset=User.objects.all())]
#     )
#     password = serializers.CharField(write_only=True)
#     first_name = serializers.CharField(required=False, allow_blank=True)
#     last_name = serializers.CharField(required=False, allow_blank=True)
#     phone_number = serializers.CharField(required=False, allow_blank=True)

#     # Student Profile Fields
#     # CHANGED: read_only=True because the backend auto-generates this now.
#     roll_number = serializers.CharField(read_only=True)
#     semester = serializers.IntegerField(write_only=True)
#     department_id = serializers.PrimaryKeyRelatedField(
#         write_only=True,
#         queryset=Department.objects.all(),
#         source="department" 
#     )

#     def create(self, validated_data):
#         # Extract profile specific fields
#         semester = validated_data.pop("semester")
#         department = validated_data.pop("department") 

#         # Use an atomic transaction block
#         with transaction.atomic():
#             # 1. Create the User Account
#             user = User.objects.create_user(
#                 username=validated_data.get("username"),
#                 email=validated_data.get("email"),
#                 password=validated_data.get("password"),
#                 first_name=validated_data.get("first_name", ""),
#                 last_name=validated_data.get("last_name", ""),
#                 phone_number=validated_data.get("phone_number", ""),
#                 role=User.Role.STUDENT
#             )

#             # 2. AUTO-ASSIGN LOGIC FOR ROLL NUMBER
#             # Example: Fetch the last student ID and increment it by 1
#             last_student = StudentProfile.objects.order_by('id').last()
#             next_id = (last_student.id + 1) if last_student else 1
#             auto_roll_number = f"STU-2026-{next_id:04d}" # Generates STU-2026-0001, STU-2026-0002, etc.

#             # 3. Create the attached Student Profile
#             student_profile = StudentProfile.objects.create(
#                 user=user,
#                 roll_number=auto_roll_number, # Assigned here
#                 semester=semester,
#                 department=department
#             )

#             # Attach the profile back to the user object so `to_representation` can read it
#             user.student_profile = student_profile

#         return user

#     def to_representation(self, instance):
#         """
#         Customized response to return the newly generated roll number.
#         """
#         # Safely get the roll number if the relation was attached
#         profile = getattr(instance, 'student_profile', None)
#         roll_number = profile.roll_number if profile else None

#         return {
#             "id": instance.id,
#             "username": instance.username,
#             "email": instance.email,
#             "role": instance.role,
#             "roll_number": roll_number, # The client sees their new auto-assigned roll number here!
#             "message": "Student registration completed successfully."
#         }


from django.db import transaction
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from student.models import StudentProfile
from authentications.models import User
from department.models import Department

class StudentRegistrationSerializer(serializers.Serializer):
    # User Account Details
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