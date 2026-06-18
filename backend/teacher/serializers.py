from rest_framework import serializers
from .models import CourseContent

class CourseContentSerializer(serializers.ModelSerializer):
    uploaded_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = CourseContent
        fields = [
            'id',
            'title',
            'description',
            'file',
            'faculty',
            'semester',
            'uploaded_by',
            'uploaded_at'
        ]