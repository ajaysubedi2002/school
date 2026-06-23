from django.shortcuts import render

# Create your views here.
from department.models import Department
from rest_framework.views import APIView
from rest_framework.response import Response

class DepartmentListView(APIView):
    def get(self, request):
        departments = Department.objects.values("id", "name", "code")
        return Response(list(departments))