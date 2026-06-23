# from rest_framework import serializers
# from .models import User

# class UserSerializer(serializers.ModelSerializer):

#     class Meta:
#         model = User
#         fields = [
#             "id",
#             "username",
#             "first_name",
#             "last_name",
#             "email",
#             "phone_number",
#             "role"
#         ]



from rest_framework import serializers
from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone_number",
            "role",
            "password",  # Added for registration purposes
        ]
        extra_kwargs = {
            "password": {"write_only": True},
        }

    def create(self, validated_data):
        # Utilizes the custom UserManager to hash the password correctly
        return User.objects.create_user(**validated_data)
