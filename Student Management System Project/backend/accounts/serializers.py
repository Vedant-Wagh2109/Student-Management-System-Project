from rest_framework import serializers

from .models import (
    Department,
    HOD,
    Teacher,
    Student,
    StudentResult,
    Subject,
    CollegeHoliday,
)


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = "__all__"


class HODSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source="department.department_name",
        read_only=True
    )

    class Meta:
        model = HOD
        fields = "__all__"


class TeacherSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source="department.department_name",
        read_only=True
    )

    department_code = serializers.CharField(
        source="department.department_code",
        read_only=True
    )

    class Meta:
        model = Teacher
        fields = [
            "id",
            "full_name",
            "email",
            "phone_number",
            "password",
            "department",
            "department_name",
            "department_code",
        ]


class StudentSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source="department.department_name",
        read_only=True
    )

    department_code = serializers.CharField(
        source="department.department_code",
        read_only=True
    )

    class Meta:
        model = Student
        fields = [
            "id",
            "enrollment_number",
            "roll_number",
            "full_name",
            "gender",
            "current_year",
            "current_semester",
            "email",
            "password",
            "phone_number",
            "address",
            "department",
            "department_name",
            "department_code",
        ]


class StudentResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentResult
        fields = "__all__"


class SubjectSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source="department.department_name",
        read_only=True
    )

    department_code = serializers.CharField(
        source="department.department_code",
        read_only=True
    )

    class Meta:
        model = Subject
        fields = [
            "id",
            "name",
            "code",
            "semester",
            "subject_type",
            "department",
            "department_name",
            "department_code",
        ]


class CollegeHolidaySerializer(serializers.ModelSerializer):
    class Meta:
        model = CollegeHoliday
        fields = "__all__"