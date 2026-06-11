from rest_framework import serializers
from .models import CourseContent

class CourseContentSerializer(serializers.ModelSerializer):
    # Mark uploaded_by as read_only because we will grab it automatically from the logged-in user
    uploaded_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = CourseContent
        fields = ['id', 'title', 'description', 'file', 'uploaded_by', 'uploaded_at']