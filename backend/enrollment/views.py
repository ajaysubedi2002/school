from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from authentications.models import User
from enrollment.models import Enrollment

from .serializers import EnrolledStudentCoursesSerializers


class EnrolledStudentCourses(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != User.Role.STUDENT:
            raise PermissionDenied("Only students can access this endpoint.")

        enrollments = (
            request.user.student_profile.enrollments
            .filter(status=Enrollment.Status.ACTIVE)
            .select_related(
                "course",
                "course__teacher",
                "course__teacher__user",
            )
        )

        serializer = EnrolledStudentCoursesSerializers(
            enrollments,
            many=True
        )

        return Response(serializer.data)