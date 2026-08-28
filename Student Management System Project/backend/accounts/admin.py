from django.contrib import admin
from .models import (
    Department,
    HOD,
    Teacher,
    Student,
    StudentResult,
    Subject,
    AttendanceSession,
    AttendanceRecord,
)

admin.site.register(Department)
admin.site.register(HOD)
admin.site.register(Teacher)
admin.site.register(Student)
admin.site.register(StudentResult)
admin.site.register(Subject)
admin.site.register(AttendanceSession)
admin.site.register(AttendanceRecord)