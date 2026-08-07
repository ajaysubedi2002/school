from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView, ListAPIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from authentications.models import User
from student.models import StudentProfile
from teacher.models import TeacherProfile

from .models import Course, CourseContent
from .serializers import CourseSerializer, CourseContentSerializer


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

        if user.role == User.Role.TEACHER:
            try:
                teacher = user.teacher_profile
            except TeacherProfile.DoesNotExist:
                return Course.objects.none()

            return queryset.filter(teacher=teacher)

        if user.role == User.Role.ADMIN:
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


class CourseDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Course.objects.select_related(
            "department",
            "teacher",
            "teacher__user",
        )

        if user.role == User.Role.ADMIN:
            return queryset

        if user.role == User.Role.TEACHER:
            teacher = TeacherProfile.objects.filter(user=user).first()
            if teacher is None:
                return Course.objects.none()
            return queryset.filter(teacher=teacher)

        return Course.objects.none()


class CourseContentListCreateView(ListCreateAPIView):
    """
    GET:  List all courses.
    POST: Create a new course.
    """
    queryset = CourseContent.objects.all()
    serializer_class = CourseContentSerializer


class CourseContentByCourseView(ListAPIView):
    serializer_class = CourseContentSerializer

    def get_queryset(self):
        return CourseContent.objects.filter(course_id=self.kwargs["course_id"])


class CourseContentUploadView(ListCreateAPIView):
    """
    GET:  List all uploaded materials.
    POST: Upload new course content (handles files via form-data).
    """
    queryset = CourseContent.objects.select_related("course", "uploaded_by")
    serializer_class = CourseContentSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        if self.request.user.role != User.Role.TEACHER:
            raise PermissionDenied("Only teachers can upload course materials.")

        teacher = TeacherProfile.objects.filter(user=self.request.user).first()
        if teacher is None:
            raise PermissionDenied("Teacher profile not found.")

        serializer.save(uploaded_by=teacher)


class CourseContentDetailView(RetrieveUpdateDestroyAPIView):
    """
    GET:    Retrieve a specific course content details.
    PUT:    Update/Modify the course content (Replace file/details).
    PATCH:  Partially update the details (e.g., just updating the title).
    DELETE: Delete the course content.
    """
    queryset = CourseContent.objects.select_related("course", "uploaded_by")
    serializer_class = CourseContentSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]