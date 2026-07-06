from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import PermissionDenied
from .models import Course, CourseContent
from .serializers import CourseSerializer, CourseContentSerializer
from teacher.models import TeacherProfile
from rest_framework.permissions import IsAuthenticated
from student.models import StudentProfile
from teacher.models import TeacherProfile
from authentications.models import User

class CourseListCreateView(ListCreateAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Course.objects.select_related(
            "department",
            "teacher",
            "teacher__user",
        )

        if user.role == User.Role.STUDENT:
            try:
                student = user.student_profile
            except StudentProfile.DoesNotExist:
                return Course.objects.none()

            return queryset.filter(
                department=student.department,
                semester=student.semester,
            )

        elif user.role == User.Role.TEACHER:
            try:
                teacher = user.teacher_profile
            except TeacherProfile.DoesNotExist:
                return Course.objects.none()

            return queryset.filter(teacher=teacher)

        elif user.role == User.Role.ADMIN:
            return queryset

        return Course.objects.none()

    def perform_create(self, serializer):
        if self.request.user.role != User.Role.TEACHER:
            raise PermissionDenied("Only teachers can create courses.")

        teacher, _ = TeacherProfile.objects.get_or_create(
            user=self.request.user,
            defaults={"employee_id": f"EMP-{self.request.user.id}"},
        )

        serializer.save(teacher=teacher)

class CourseContentListCreateView(ListCreateAPIView):
    """
    GET:  List all courses.
    POST: Create a new course.
    """
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer 



class CourseContentUploadView(ListCreateAPIView):
    """
    GET:  List all uploaded materials.
    POST: Upload new course content (handles files via form-data).
    """
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer
    parser_classes = (MultiPartParser, FormParser)

    def perform_create(self, serializer):
        # Automatically attach the teacher if authenticated
        teacher = None
        if self.request.user.is_authenticated:
            teacher = TeacherProfile.objects.filter(user=self.request.user).first()
        serializer.save(uploaded_by=teacher)

class CourseContentDetailView(RetrieveUpdateDestroyAPIView):
    """
    GET:    Retrieve a specific course content details.
    PUT:    Update/Modify the course content (Replace file/details).
    PATCH:  Partially update the details (e.g., just updating the title).
    DELETE: Delete the course content.
    """
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer
    parser_classes = (MultiPartParser, FormParser)  # Keeps file modification supported