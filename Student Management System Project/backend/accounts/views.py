from django.contrib.auth.models import User
from django.db.models import Q
from django.utils import timezone
import random
import csv
import io

from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Department,
    HOD,
    Teacher,
    Student,
    StudentResult,
    Subject,
    AttendanceSession,
    AttendanceRecord,
    CollegeHoliday,
)

from .serializers import (
    DepartmentSerializer,
    HODSerializer,
    TeacherSerializer,
    StudentSerializer,
    StudentResultSerializer,
    SubjectSerializer,
    CollegeHolidaySerializer,
)

def get_current_academic_info():
    now = timezone.localtime(timezone.now())
    month = now.month

    if 7 <= month <= 12:
        session_type = "WINTER_ODD"
        session_name = "Winter Session (Odd Semesters)"
        academic_year = f"{now.year}-{now.year + 1}"
        active_semesters = [1, 3, 5]
        active_term_short = "Odd (Sem 1, 3, 5)"
        year_to_sem = {
            "First Year": 1,
            "Second Year": 3,
            "Third Year": 5
        }
    else:
        session_type = "SUMMER_EVEN"
        session_name = "Summer Session (Even Semesters)"
        academic_year = f"{now.year - 1}-{now.year}"
        active_semesters = [2, 4, 6]
        active_term_short = "Even (Sem 2, 4, 6)"
        year_to_sem = {
            "First Year": 2,
            "Second Year": 4,
            "Third Year": 6
        }

    is_sunday = now.weekday() == 6
    today = now.date()
    active_holiday = CollegeHoliday.objects.filter(
        start_date__lte=today,
        end_date__gte=today
    ).first()

    attendance_locked = is_sunday or (active_holiday is not None)
    lock_reason = ""
    if is_sunday:
        lock_reason = "Today is Sunday (Weekly Off). Attendance cannot be conducted."
    elif active_holiday:
        lock_reason = f"Today is an official holiday: '{active_holiday.title}' ({active_holiday.get_holiday_type_display() if hasattr(active_holiday, 'get_holiday_type_display') else active_holiday.holiday_type}). Attendance is locked."

    return {
        "session_type": session_type,
        "session_name": session_name,
        "academic_year": academic_year,
        "active_term_short": active_term_short,
        "active_semesters": active_semesters,
        "year_to_sem": year_to_sem,
        "current_date_ist": now.strftime("%d %b %Y"),
        "current_time_ist": now.strftime("%I:%M %p"),
        "full_ist_timestamp": now.strftime("%d %b %Y, %I:%M %p IST"),
        "day_of_week": now.strftime("%A"),
        "is_sunday": is_sunday,
        "attendance_locked": attendance_locked,
        "lock_reason": lock_reason,
        "location": "Pune / Maharashtra (IST)",
    }

@api_view(["GET"])
def academic_term_info(request):
    return Response(get_current_academic_info())

@api_view(["GET", "POST", "DELETE"])
def holiday_list(request):
    if request.method == "GET":
        holidays = CollegeHoliday.objects.all().order_by("-start_date")
        serializer = CollegeHolidaySerializer(holidays, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        serializer = CollegeHolidaySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        holiday_id = request.data.get("id") or request.GET.get("id")
        if not holiday_id:
            return Response({"error": "Holiday ID is required"}, status=400)
        try:
            holiday = CollegeHoliday.objects.get(id=holiday_id)
            holiday.delete()
            return Response({"message": "Holiday deleted successfully"})
        except CollegeHoliday.DoesNotExist:
            return Response({"error": "Holiday not found"}, status=404)

@api_view(["POST"])
def login(request):
    raw_identifier = request.data.get("email", "")
    password = request.data.get("password", "")

    identifier = raw_identifier.strip() if isinstance(raw_identifier, str) else ""
    password = password.strip() if isinstance(password, str) else ""

    if not identifier or not password:
        return Response(
            {"error": "Email/Username and password are required"},
            status=400
        )

    try:
        admins = User.objects.filter(
            Q(email__iexact=identifier) | Q(username__iexact=identifier)
        )
        for admin in admins:
            if admin.check_password(password) and admin.is_superuser:
                return Response({
                    "id": admin.id,
                    "role": "Admin",
                    "name": admin.get_full_name() or admin.username,
                    "email": admin.email,
                    "phone_number": "",
                    "department": None,
                    "department_name": "All Departments",
                })
    except Exception:
        pass

    try:
        hods = HOD.objects.filter(email__iexact=identifier)
        for hod in hods:
            if hod.password == password:
                return Response({
                    "id": hod.id,
                    "role": "HOD",
                    "name": hod.full_name,
                    "email": hod.email,
                    "phone_number": hod.phone_number,
                    "department": hod.department.id,
                    "department_name": hod.department.department_name,
                })
    except Exception:
        pass

    try:
        teachers = Teacher.objects.filter(email__iexact=identifier)
        for teacher in teachers:
            if teacher.password == password:
                return Response({
                    "id": teacher.id,
                    "role": "Teacher",
                    "name": teacher.full_name,
                    "email": teacher.email,
                    "phone_number": teacher.phone_number,
                    "department": teacher.department.id,
                    "department_name": teacher.department.department_name,
                })
    except Exception:
        pass

    try:
        students = Student.objects.filter(
            Q(email__iexact=identifier) | Q(enrollment_number__iexact=identifier)
        )
        for student in students:
            if student.password == password:
                return Response({
                    "id": student.id,
                    "role": "Student",
                    "name": student.full_name,
                    "email": student.email,
                    "phone_number": student.phone_number,
                    "enrollment_number": student.enrollment_number,
                    "roll_number": student.roll_number,
                    "gender": student.gender,
                    "current_year": student.current_year,
                    "current_semester": student.current_semester,
                    "department": student.department.id,
                    "department_name": student.department.department_name,
                })
    except Exception:
        pass

    return Response(
        {"error": "Invalid email/username or password"},
        status=401
    )

@api_view(["PUT", "POST"])
def change_password(request):
    user_id = request.data.get("id") or request.data.get("user_id")
    role = request.data.get("role")
    old_password = request.data.get("old_password") or request.data.get("current_password")
    new_password = request.data.get("new_password")

    if not user_id or not role or not old_password or not new_password:
        return Response(
            {"error": "All fields are required"},
            status=400
        )

    if role == "Admin":
        try:
            user = User.objects.get(id=user_id)
            if not user.check_password(old_password):
                return Response(
                    {"error": "Current password is incorrect"},
                    status=400
                )
            user.set_password(new_password)
            user.save()
            return Response({"message": "Password changed successfully"})
        except User.DoesNotExist:
            return Response({"error": "Admin not found"}, status=404)

    if role == "HOD":
        try:
            user = HOD.objects.get(id=user_id)
            if user.password != old_password:
                return Response(
                    {"error": "Current password is incorrect"},
                    status=400
                )
            user.password = new_password
            user.save()
            return Response({"message": "Password changed successfully"})
        except HOD.DoesNotExist:
            return Response({"error": "HOD not found"}, status=404)

    if role == "Teacher":
        try:
            user = Teacher.objects.get(id=user_id)
            if user.password != old_password:
                return Response(
                    {"error": "Current password is incorrect"},
                    status=400
                )
            user.password = new_password
            user.save()
            return Response({"message": "Password changed successfully"})
        except Teacher.DoesNotExist:
            return Response({"error": "Teacher not found"}, status=404)

    if role == "Student":
        try:
            user = Student.objects.get(id=user_id)
            if user.password != old_password:
                return Response(
                    {"error": "Current password is incorrect"},
                    status=400
                )
            user.password = new_password
            user.save()
            return Response({"message": "Password changed successfully"})
        except Student.DoesNotExist:
            return Response({"error": "Student not found"}, status=404)

    return Response({"error": "Invalid role"}, status=400)

@api_view(["PUT", "POST"])
def update_profile(request):
    user_id = request.data.get("id") or request.data.get("user_id")
    role = request.data.get("role")
    name = str(request.data.get("name", "")).strip()
    email = str(request.data.get("email", "")).strip()
    phone_number = str(request.data.get("phone_number", "")).strip()

    if not user_id or not role:
        return Response({"error": "User ID and role are required"}, status=400)

    if role == "Admin":
        try:
            admin = User.objects.get(id=user_id)
            if email and email.lower() != (admin.email or "").lower():
                if User.objects.filter(Q(email__iexact=email) | Q(username__iexact=email)).exclude(id=admin.id).exists():
                    return Response({"error": f"Email '{email}' is already in use by another admin account."}, status=400)
                admin.email = email
                admin.username = email
            if name:
                parts = name.split(" ", 1)
                admin.first_name = parts[0]
                admin.last_name = parts[1] if len(parts) > 1 else ""
            admin.save()
            return Response({
                "id": admin.id,
                "role": "Admin",
                "name": admin.get_full_name() or admin.username,
                "email": admin.email,
                "phone_number": "",
                "department": None,
                "department_name": "All Departments",
            })
        except User.DoesNotExist:
            return Response({"error": "Admin not found"}, status=404)

    elif role == "HOD":
        try:
            hod = HOD.objects.get(id=user_id)
            if email and email.lower() != (hod.email or "").lower():
                if HOD.objects.filter(email__iexact=email).exclude(id=hod.id).exists():
                    return Response({"error": f"Email '{email}' is already in use by another HOD."}, status=400)
                hod.email = email
            if name:
                hod.full_name = name
            if phone_number:
                hod.phone_number = phone_number
            hod.save()
            return Response({
                "id": hod.id,
                "role": "HOD",
                "name": hod.full_name,
                "email": hod.email,
                "phone_number": hod.phone_number,
                "department": hod.department.id,
                "department_name": hod.department.department_name,
            })
        except HOD.DoesNotExist:
            return Response({"error": "HOD not found"}, status=404)

    elif role == "Teacher":
        try:
            teacher = Teacher.objects.get(id=user_id)
            if email and email.lower() != (teacher.email or "").lower():
                if Teacher.objects.filter(email__iexact=email).exclude(id=teacher.id).exists():
                    return Response({"error": f"Email '{email}' is already in use by another faculty member."}, status=400)
                teacher.email = email
            if name:
                teacher.full_name = name
            if phone_number:
                teacher.phone_number = phone_number
            teacher.save()
            return Response({
                "id": teacher.id,
                "role": "Teacher",
                "name": teacher.full_name,
                "email": teacher.email,
                "phone_number": teacher.phone_number,
                "department": teacher.department.id,
                "department_name": teacher.department.department_name,
            })
        except Teacher.DoesNotExist:
            return Response({"error": "Teacher not found"}, status=404)

    elif role == "Student":
        try:
            student = Student.objects.get(id=user_id)
            if email and email.lower() != (student.email or "").lower():
                if Student.objects.filter(email__iexact=email).exclude(id=student.id).exists():
                    return Response({"error": f"Email '{email}' is already in use by another student."}, status=400)
                student.email = email
            if name:
                student.full_name = name
            if phone_number:
                student.phone_number = phone_number
            student.save()
            return Response({
                "id": student.id,
                "role": "Student",
                "name": student.full_name,
                "email": student.email,
                "phone_number": student.phone_number,
                "enrollment_number": student.enrollment_number,
                "roll_number": student.roll_number,
                "gender": student.gender,
                "current_year": student.current_year,
                "current_semester": student.current_semester,
                "department": student.department.id,
                "department_name": student.department.department_name,
            })
        except Student.DoesNotExist:
            return Response({"error": "Student not found"}, status=404)

    return Response({"error": "Invalid role"}, status=400)

@api_view(["GET", "POST"])
def department_list(request):
    if request.method == "GET":
        departments = Department.objects.all()
        serializer = DepartmentSerializer(departments, many=True)
        return Response(serializer.data)

    serializer = DepartmentSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)

@api_view(["GET", "POST", "PUT", "DELETE"])
def hod_list(request):
    if request.method == "GET":
        hods = HOD.objects.all()
        serializer = HODSerializer(hods, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        serializer = HODSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    hod_id = request.data.get("id")
    if not hod_id:
        return Response({"error": "HOD id is required"}, status=400)

    try:
        hod = HOD.objects.get(id=hod_id)
    except HOD.DoesNotExist:
        return Response({"error": "HOD not found"}, status=404)

    if request.method == "PUT":
        serializer = HODSerializer(hod, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        hod.delete()
        return Response({"message": "HOD deleted successfully"})

@api_view(["GET", "POST", "PUT", "DELETE"])
def teacher_list(request):
    department_id = request.GET.get("department")

    if request.method == "GET":
        teachers = Teacher.objects.all()
        if department_id:
            teachers = teachers.filter(department_id=department_id)
        serializer = TeacherSerializer(teachers, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        serializer = TeacherSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    teacher_id = request.data.get("id")
    if not teacher_id:
        return Response({"error": "Teacher id is required"}, status=400)

    try:
        teacher = Teacher.objects.get(id=teacher_id)
    except Teacher.DoesNotExist:
        return Response({"error": "Teacher not found"}, status=404)

    if request.method == "PUT":
        serializer = TeacherSerializer(teacher, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        teacher.delete()
        return Response({"message": "Teacher deleted successfully"})

@api_view(["GET", "POST", "PUT", "DELETE"])
def student_list(request):
    department_id = request.GET.get("department")
    year = request.GET.get("year")

    if request.method == "GET":
        students = Student.objects.all()
        if department_id:
            students = students.filter(department_id=department_id)
        if year:
            students = students.filter(current_year=year)
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        serializer = StudentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    enrollment_number = request.data.get("enrollment_number")
    if not enrollment_number:
        return Response({"error": "Enrollment number is required"}, status=400)

    try:
        student = Student.objects.get(enrollment_number=enrollment_number)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=404)

    if request.method == "PUT":
        serializer = StudentSerializer(student, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        student.delete()
        return Response({"message": "Student deleted successfully"})

@api_view(["POST"])
def bulk_upload_students(request):
    file = request.FILES.get("file")
    if not file:
        return Response({
            "error": "No CSV file provided",
            "message": "No CSV file provided",
            "created_count": 0,
            "errors": ["Please select a .csv file to upload."]
        }, status=400)

    if not file.name.lower().endswith(".csv"):
        return Response({
            "error": "Invalid file format",
            "message": "Invalid file format",
            "created_count": 0,
            "errors": ["File must have a .csv extension."]
        }, status=400)

    department_id = request.data.get("department")
    default_password = request.data.get("default_password", "welcome123") or "welcome123"

    dept = None
    if department_id and str(department_id).strip().isdigit():
        dept = Department.objects.filter(id=int(department_id)).first()

    try:
        decoded_file = file.read().decode("utf-8-sig")
    except UnicodeDecodeError:
        try:
            file.seek(0)
            decoded_file = file.read().decode("latin-1")
        except Exception as e:
            return Response({
                "error": f"Failed to decode file: {str(e)}",
                "message": "Failed to decode CSV file",
                "created_count": 0,
                "errors": [str(e)]
            }, status=400)

    io_string = io.StringIO(decoded_file)
    reader = csv.DictReader(io_string)

    if not reader.fieldnames:
        return Response({
            "error": "CSV file appears empty or corrupt",
            "message": "CSV headers missing or file is empty",
            "created_count": 0,
            "errors": ["CSV headers missing or file is empty."]
        }, status=400)

    created_count = 0
    updated_count = 0
    errors = []
    row_num = 1

    sem_to_year_map = {
        1: "First Year",
        2: "First Year",
        3: "Second Year",
        4: "Second Year",
        5: "Third Year",
        6: "Third Year"
    }

    for row in reader:
        row_num += 1
        clean_row = {str(k).strip(): str(v).strip() for k, v in row.items() if k is not None}
        enrollment = clean_row.get("enrollment_number", "")
        roll = clean_row.get("roll_number", "")
        name = clean_row.get("full_name", "")
        email = clean_row.get("email", "")

        if not enrollment or not roll or not name or not email:
            errors.append(f"Row {row_num}: Missing required field (enrollment_number, roll_number, full_name, or email).")
            continue

        raw_sem = clean_row.get("current_semester", "1")
        try:
            sem = int(raw_sem)
            if sem not in range(1, 7):
                sem = 1
        except ValueError:
            sem = 1

        year = clean_row.get("current_year", "")
        if year not in ["First Year", "Second Year", "Third Year"]:
            year = sem_to_year_map.get(sem, "First Year")

        gender = clean_row.get("gender", "Other")
        if gender not in ["Male", "Female", "Other"]:
            gender = "Other"

        pwd = clean_row.get("password") or default_password
        phone = clean_row.get("phone_number", "")
        address = clean_row.get("address", "")

        row_dept = dept
        dept_code_or_name = clean_row.get("department", "")
        if dept_code_or_name:
            found_dept = Department.objects.filter(
                Q(department_code__iexact=dept_code_or_name) |
                Q(department_name__iexact=dept_code_or_name)
            ).first()
            if found_dept:
                row_dept = found_dept

        if not row_dept:
            row_dept = Department.objects.first()

        if not row_dept:
            errors.append(f"Row {row_num}: No department available in system. Please create a department first.")
            break

        try:
            student, created = Student.objects.update_or_create(
                enrollment_number=enrollment,
                defaults={
                    "roll_number": roll,
                    "full_name": name,
                    "gender": gender,
                    "current_year": year,
                    "current_semester": sem,
                    "email": email,
                    "password": pwd,
                    "phone_number": phone,
                    "address": address,
                    "department": row_dept,
                }
            )
            if created:
                created_count += 1
            else:
                updated_count += 1
        except Exception as e:
            errors.append(f"Row {row_num} ({enrollment}): {str(e)}")

    total_success = created_count + updated_count
    msg = f"Processed {total_success} student(s): {created_count} registered new, {updated_count} updated."
    if errors:
        msg += f" ({len(errors)} error(s) occurred)"

    return Response({
        "message": msg,
        "created_count": created_count,
        "updated_count": updated_count,
        "errors": errors,
    }, status=200 if total_success > 0 or not errors else 400)

@api_view(["POST"])
def promote_students(request):
    department_id = request.data.get("department_id")
    from_semester = request.data.get("from_semester")
    to_semester = request.data.get("to_semester")

    if not from_semester or not to_semester:
        return Response({"error": "Both from_semester and to_semester are required"}, status=400)

    try:
        from_sem = int(from_semester)
        to_sem = int(to_semester)
    except (ValueError, TypeError):
        return Response({"error": "Invalid semester numbers"}, status=400)

    if from_sem == to_sem:
        return Response({"error": "Source and destination semester cannot be the same"}, status=400)

    sem_to_year_map = {
        1: "First Year",
        2: "First Year",
        3: "Second Year",
        4: "Second Year",
        5: "Third Year",
        6: "Third Year"
    }

    new_year = sem_to_year_map.get(to_sem, "Third Year")

    students = Student.objects.filter(current_semester=from_sem)
    if department_id and str(department_id).strip().isdigit():
        students = students.filter(department_id=int(department_id))

    count = students.count()
    if count == 0:
        return Response({"error": f"No students found currently in Semester {from_sem} to promote."}, status=404)

    students.update(
        current_semester=to_sem,
        current_year=new_year
    )

    return Response({
        "message": f"Successfully promoted {count} student(s) from Semester {from_sem} to Semester {to_sem} ({new_year}).",
        "promoted_count": count,
        "new_semester": to_sem,
        "new_year": new_year
    })

def resolve_teacher(teacher_id=None, email=None, department_id=None):
    if teacher_id is not None:
        raw_id = str(teacher_id).strip()
        if raw_id.isdigit():
            teacher = Teacher.objects.filter(id=int(raw_id)).first()
            if teacher:
                return teacher
        teacher = Teacher.objects.filter(email__iexact=raw_id).first()
        if teacher:
            return teacher

    if email:
        teacher = Teacher.objects.filter(email__iexact=str(email).strip()).first()
        if teacher:
            return teacher

    if department_id is not None:
        raw_dept = str(department_id).strip()
        if raw_dept.isdigit():
            teacher = Teacher.objects.filter(department_id=int(raw_dept)).first()
            if teacher:
                return teacher

    return None

def resolve_student(student_id=None, email=None, enrollment_number=None):
    if student_id is not None:
        raw_id = str(student_id).strip()
        if raw_id.isdigit():
            student = Student.objects.filter(id=int(raw_id)).first()
            if student:
                return student
        student = Student.objects.filter(
            Q(enrollment_number__iexact=raw_id) |
            Q(email__iexact=raw_id)
        ).first()
        if student:
            return student

    if enrollment_number:
        raw_enroll = str(enrollment_number).strip()
        student = Student.objects.filter(enrollment_number__iexact=raw_enroll).first()
        if student:
            return student

    if email:
        raw_email = str(email).strip()
        student = Student.objects.filter(email__iexact=raw_email).first()
        if student:
            return student

    return None

@api_view(["GET", "PUT"])
def student_detail(request, enrollment_number):
    student = resolve_student(enrollment_number, enrollment_number=enrollment_number)
    if not student:
        return Response({"error": "Student not found"}, status=404)

    if request.method == "GET":
        serializer = StudentSerializer(student)
        return Response(serializer.data)

    data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
    new_pass = data.get("password") or data.get("new_password")
    if new_pass and str(new_pass).strip():
        data["password"] = str(new_pass).strip()
    else:
        data["password"] = student.password

    serializer = StudentSerializer(
        student,
        data=data,
        partial=True
    )
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=400)

@api_view(["GET"])
def student_results(request, enrollment_number):
    student = resolve_student(enrollment_number, enrollment_number=enrollment_number)
    if not student:
        return Response({"error": "Student not found"}, status=404)

    results = StudentResult.objects.filter(student=student)
    serializer = StudentResultSerializer(results, many=True)
    return Response(serializer.data)

@api_view(["GET", "POST", "PUT", "DELETE"])
def result_list(request):
    if request.method == "GET":
        results = StudentResult.objects.all()
        serializer = StudentResultSerializer(results, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        student_id = request.data.get("student")
        semester = request.data.get("semester")

        if student_id and semester:
            existing = StudentResult.objects.filter(
                student_id=student_id,
                semester=semester
            ).first()

            if existing:
                serializer = StudentResultSerializer(existing, data=request.data)
                if serializer.is_valid():
                    serializer.save()
                    return Response(serializer.data, status=200)
                return Response(serializer.errors, status=400)

        serializer = StudentResultSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    result_id = request.data.get("id")
    if not result_id:
        return Response({"error": "Result id is required"}, status=400)

    try:
        result = StudentResult.objects.get(id=result_id)
    except StudentResult.DoesNotExist:
        return Response({"error": "Result not found"}, status=404)

    if request.method == "PUT":
        serializer = StudentResultSerializer(result, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        result.delete()
        return Response({"message": "Result deleted successfully"})

@api_view(["GET", "POST", "PUT", "DELETE"])
def subject_list(request):
    department_id = request.GET.get("department")
    semester = request.GET.get("semester")

    if request.method == "GET":
        subjects = Subject.objects.all()
        if department_id:
            subjects = subjects.filter(department_id=department_id)
        if semester:
            subjects = subjects.filter(semester=semester)
        serializer = SubjectSerializer(subjects, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        serializer = SubjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    subject_id = request.data.get("id")
    if not subject_id:
        return Response({"error": "Subject id is required"}, status=400)

    try:
        subject = Subject.objects.get(id=subject_id)
    except Subject.DoesNotExist:
        return Response({"error": "Subject not found"}, status=404)

    if request.method == "PUT":
        serializer = SubjectSerializer(subject, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":
        subject.delete()
        return Response({"message": "Subject deleted successfully"})

@api_view(["GET"])
def teacher_attendance_subjects(request):
    teacher_id = request.GET.get("teacher_id")
    email = request.GET.get("email")
    department_id = request.GET.get("department")
    semester = request.GET.get("semester")

    if not semester:
        return Response({"error": "Semester is required"}, status=400)

    teacher = resolve_teacher(teacher_id, email, department_id)
    if not teacher:
        return Response({"error": "Teacher not found. Please log in again."}, status=404)

    try:
        semester = int(semester)
    except (ValueError, TypeError):
        return Response({"error": "Invalid semester"}, status=400)

    subjects = Subject.objects.filter(
        department=teacher.department,
        semester=semester
    ).order_by("code")

    serializer = SubjectSerializer(subjects, many=True)
    return Response(serializer.data)

@api_view(["POST"])
def generate_attendance_code(request):
    now_ist = timezone.localtime(timezone.now())
    today = now_ist.date()

    if now_ist.weekday() == 6:
        return Response(
            {"error": "Today is Sunday (Weekly Off). Attendance cannot be conducted on Sundays."},
            status=400
        )

    active_holiday = CollegeHoliday.objects.filter(
        start_date__lte=today,
        end_date__gte=today
    ).first()

    if active_holiday:
        return Response(
            {"error": f"Attendance locked: Today is an official holiday/vacation break ('{active_holiday.title}')."},
            status=400
        )

    teacher_id = request.data.get("teacher_id")
    email = request.data.get("email")
    department_id = request.data.get("department")
    subject_id = request.data.get("subject_id")
    semester = request.data.get("semester")
    attendance_type = request.data.get("attendance_type")

    if not all([subject_id, semester, attendance_type]):
        return Response(
            {"error": "Subject, semester, and attendance type are required"},
            status=400
        )

    if attendance_type not in ["THEORY", "PRACTICAL"]:
        return Response({"error": "Invalid attendance type"}, status=400)

    teacher = resolve_teacher(teacher_id, email, department_id)
    if not teacher:
        return Response({"error": "Teacher not found. Please log in again."}, status=404)

    try:
        semester = int(semester)
    except (ValueError, TypeError):
        return Response({"error": "Invalid semester"}, status=400)

    try:
        subject = Subject.objects.get(
            id=int(subject_id),
            department=teacher.department,
            semester=semester
        )
    except Subject.DoesNotExist:
        return Response(
            {"error": "Subject not found for this teacher's department and semester"},
            status=404
        )

    if subject.subject_type == "THEORY" and attendance_type != "THEORY":
        return Response({"error": "This subject only has theory attendance"}, status=400)
    elif subject.subject_type == "PRACTICAL" and attendance_type != "PRACTICAL":
        return Response({"error": "This subject only has practical attendance"}, status=400)

    AttendanceSession.objects.filter(
        teacher=teacher,
        subject=subject,
        semester=semester,
        attendance_type=attendance_type,
        active=True
    ).update(active=False)

    code = str(random.randint(100000, 999999))

    session = AttendanceSession.objects.create(
        teacher=teacher,
        subject=subject,
        semester=semester,
        attendance_type=attendance_type,
        code=code,
        active=True
    )

    return Response(
        {
            "message": "Attendance code generated successfully",
            "session_id": session.id,
            "code": code,
            "subject": subject.name,
            "subject_code": subject.code,
            "semester": semester,
            "attendance_type": attendance_type,
        },
        status=201
    )

@api_view(["POST"])
def join_attendance(request):
    now_ist = timezone.localtime(timezone.now())
    today = now_ist.date()

    if now_ist.weekday() == 6:
        return Response(
            {"error": "Today is Sunday (Weekly Off). Attendance cannot be marked on Sundays."},
            status=400
        )

    active_holiday = CollegeHoliday.objects.filter(
        start_date__lte=today,
        end_date__gte=today
    ).first()

    if active_holiday:
        return Response(
            {"error": f"Attendance locked: Today is an official holiday/vacation break ('{active_holiday.title}')."},
            status=400
        )

    student_id = request.data.get("student_id")
    email = request.data.get("email")
    enrollment_number = request.data.get("enrollment_number")
    code = request.data.get("code")

    if not code:
        return Response({"error": "Attendance code is required"}, status=400)

    student = resolve_student(student_id, email, enrollment_number)
    if not student:
        return Response({"error": "Student not found. Please log in again."}, status=404)

    session = AttendanceSession.objects.filter(
        code=str(code).strip(),
        active=True
    ).order_by("-created_at").first()

    if not session:
        return Response({"error": "Invalid or expired attendance code"}, status=404)

    if student.department_id != session.subject.department_id:
        return Response(
            {"error": f"Department mismatch: You are in {student.department.department_name}, but attendance is for {session.subject.department.department_name}."},
            status=403
        )

    if student.current_semester != session.semester:
        return Response(
            {"error": f"Semester mismatch: You are in Semester {student.current_semester}, but attendance is for Semester {session.semester}."},
            status=403
        )

    existing_record = AttendanceRecord.objects.filter(
        attendance_session=session,
        student=student
    ).first()

    if existing_record:
        return Response(
            {"error": "Attendance already marked", "attendance_id": existing_record.id},
            status=400
        )

    record = AttendanceRecord.objects.create(
        attendance_session=session,
        student=student,
        present=True
    )

    return Response(
        {
            "message": "Attendance marked successfully",
            "attendance_id": record.id,
            "student_id": student.id,
            "subject": session.subject.name,
            "subject_code": session.subject.code,
            "attendance_type": session.attendance_type,
            "semester": session.semester,
            "present": True,
        },
        status=201
    )

@api_view(["GET"])
def student_attendance(request):
    student_id = request.GET.get("student_id")
    email = request.GET.get("email")
    enrollment_number = request.GET.get("enrollment_number")
    semester = request.GET.get("semester")

    if not semester:
        return Response({"error": "Semester is required"}, status=400)

    student = resolve_student(student_id, email, enrollment_number)
    if not student:
        return Response({"error": "Student not found. Please log in again."}, status=404)

    try:
        semester = int(semester)
    except (ValueError, TypeError):
        return Response({"error": "Invalid semester"}, status=400)

    subjects = Subject.objects.filter(
        department=student.department,
        semester=semester
    ).order_by("subject_type", "code")

    attendance_data = []
    for subject in subjects:
        if subject.subject_type in ["THEORY", "BOTH"]:
            theory_sessions = AttendanceSession.objects.filter(
                subject=subject,
                semester=semester,
                attendance_type="THEORY"
            )
            theory_total = theory_sessions.count()
            theory_present = AttendanceRecord.objects.filter(
                attendance_session__in=theory_sessions,
                student=student,
                present=True
            ).count()
            theory_percentage = (
                round((theory_present / theory_total) * 100)
                if theory_total > 0
                else 0
            )
            attendance_data.append({
                "subject_id": subject.id,
                "name": subject.name,
                "code": subject.code,
                "type": "THEORY",
                "present": theory_present,
                "total": theory_total,
                "percentage": theory_percentage,
            })

        if subject.subject_type in ["PRACTICAL", "BOTH"]:
            practical_sessions = AttendanceSession.objects.filter(
                subject=subject,
                semester=semester,
                attendance_type="PRACTICAL"
            )
            practical_total = practical_sessions.count()
            practical_present = AttendanceRecord.objects.filter(
                attendance_session__in=practical_sessions,
                student=student,
                present=True
            ).count()
            practical_percentage = (
                round((practical_present / practical_total) * 100)
                if practical_total > 0
                else 0
            )
            attendance_data.append({
                "subject_id": subject.id,
                "name": subject.name,
                "code": subject.code,
                "type": "PRACTICAL",
                "present": practical_present,
                "total": practical_total,
                "percentage": practical_percentage,
            })

    return Response({
        "student": {
            "id": student.id,
            "name": student.full_name,
            "enrollment_number": student.enrollment_number,
            "semester": semester,
            "department": student.department.department_name,
            "department_name": student.department.department_name,
        },
        "attendance": attendance_data,
    })

@api_view(["GET"])
def teacher_attendance_history(request):
    teacher_id = request.GET.get("teacher_id")
    email = request.GET.get("email")
    department_id = request.GET.get("department")

    teacher = resolve_teacher(teacher_id, email, department_id)
    if not teacher:
        return Response({"error": "Teacher not found"}, status=404)

    sessions = (
        AttendanceSession.objects.filter(teacher=teacher)
        .select_related("subject")
        .prefetch_related("records__student")
        .order_by("-created_at")
    )

    data = []
    for s in sessions:
        local_time = timezone.localtime(s.created_at) if s.created_at else None
        records = s.records.filter(present=True).select_related("student")
        attendees = [
            {
                "student_id": r.student.id,
                "name": r.student.full_name,
                "enrollment_number": r.student.enrollment_number,
                "roll_number": r.student.roll_number,
                "marked_at": timezone.localtime(r.marked_at).strftime("%I:%M %p") if r.marked_at else "",
            }
            for r in records
        ]

        data.append({
            "session_id": s.id,
            "subject_name": s.subject.name,
            "subject_code": s.subject.code,
            "semester": s.semester,
            "attendance_type": s.attendance_type,
            "code": s.code,
            "date": local_time.strftime("%b %d, %Y") if local_time else s.date.strftime("%b %d, %Y"),
            "created_time": local_time.strftime("%I:%M %p") if local_time else "",
            "active": s.active,
            "total_present": len(attendees),
            "attendees": attendees,
        })

    return Response(data)

@api_view(["GET"])
def teacher_lecture_summary(request):
    department_id = request.GET.get("department")
    academic_info = get_current_academic_info()

    teachers = Teacher.objects.all().select_related("department")
    if department_id and str(department_id).strip().isdigit():
        teachers = teachers.filter(department_id=int(department_id))

    def sem_to_year(sem):
        if sem in [1, 2]:
            return "First Year"
        elif sem in [3, 4]:
            return "Second Year"
        elif sem in [5, 6]:
            return "Third Year"
        return "Other"

    results = []
    for teacher in teachers:
        sessions = (
            AttendanceSession.objects.filter(teacher=teacher)
            .select_related("subject")
            .prefetch_related("records")
            .order_by("-created_at")
        )

        total_sessions = sessions.count()
        theory_count = sessions.filter(attendance_type="THEORY").count()
        practical_count = sessions.filter(attendance_type="PRACTICAL").count()

        total_attendances = AttendanceRecord.objects.filter(
            attendance_session__in=sessions,
            present=True
        ).count()

        year_breakdown = {
            "First Year": {"total": 0, "theory": 0, "practical": 0, "semesters": {1: 0, 2: 0}},
            "Second Year": {"total": 0, "theory": 0, "practical": 0, "semesters": {3: 0, 4: 0}},
            "Third Year": {"total": 0, "theory": 0, "practical": 0, "semesters": {5: 0, 6: 0}},
        }

        recent_logs = []
        for s in sessions:
            yr = sem_to_year(s.semester)
            if yr in year_breakdown:
                year_breakdown[yr]["total"] += 1
                if s.attendance_type == "THEORY":
                    year_breakdown[yr]["theory"] += 1
                else:
                    year_breakdown[yr]["practical"] += 1
                
                if s.semester in year_breakdown[yr]["semesters"]:
                    year_breakdown[yr]["semesters"][s.semester] += 1

            if len(recent_logs) < 15:
                local_time = timezone.localtime(s.created_at) if s.created_at else None
                recent_logs.append({
                    "id": s.id,
                    "subject_name": s.subject.name,
                    "subject_code": s.subject.code,
                    "year": yr,
                    "semester": s.semester,
                    "type": s.attendance_type,
                    "code": s.code,
                    "date": local_time.strftime("%d %b %Y") if local_time else s.date.strftime("%d %b %Y"),
                    "time": local_time.strftime("%I:%M %p") if local_time else "",
                    "attendees_count": s.records.filter(present=True).count(),
                })

        results.append({
            "teacher_id": teacher.id,
            "name": teacher.full_name,
            "email": teacher.email,
            "phone_number": teacher.phone_number,
            "department_id": teacher.department.id,
            "department_name": teacher.department.department_name,
            "department_code": teacher.department.department_code,
            "total_lectures_conducted": total_sessions,
            "theory_conducted": theory_count,
            "practical_conducted": practical_count,
            "total_students_attended": total_attendances,
            "year_breakdown": year_breakdown,
            "recent_sessions": recent_logs,
        })

    return Response({
        "academic_term": academic_info,
        "teachers": results,
    })