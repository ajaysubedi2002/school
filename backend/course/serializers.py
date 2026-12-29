from rest_framework import serializers
from .models import Course, CourseContent


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'


class CourseContentSerializer(serializers.ModelSerializer):
    # Read-only URL pointing directly to the file in S3-compatible storage.
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = CourseContent
        fields = [
            'id', 'course', 'title', 'description',
            'file', 'file_url', 'uploaded_by', 'uploaded_at',
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at', 'file_url']
        extra_kwargs = {
            # Make `file` write-only so the raw object key isn't exposed;
            # clients should use `file_url` to access the file.
            'file': {'write_only': True, 'required': True},
        }

    def get_file_url(self, obj):
        return obj.file_url

    def validate_file(self, value):
        """Extra content-type check on top of the model validator."""
        if value.content_type != 'application/pdf':
            raise serializers.ValidationError("Only PDF files are accepted.")
        return value
