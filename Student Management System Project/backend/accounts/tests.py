from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from .models import Department, HOD, Teacher, Student, Subject, StudentResult, AttendanceSession, AttendanceRecord


class AccountsAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.department = Department.objects.create(
            department_name="Computer Science",
            department_code="CS"
        )
        self.admin = User.objects.create_superuser(
            username="admin",
            email="admin@test.com",
            password="adminpassword"
        )
        self.hod = HOD.objects.create(
            full_name="HOD Test",
            email="hod@test.com",
            phone_number="1234567890",
            password="hodpassword",
            department=self.department
        )
        self.teacher = Teacher.objects.create(
            full_name="Teacher Test",
            email="teacher@test.com",
            phone_number="1234567890",
            password="teacherpassword",
            department=self.department
        )
        self.student = Student.objects.create(
            full_name="Student Test",
            email="student@test.com",
            password="studentpassword",
            phone_number="1234567890",
            enrollment_number="EN123456",
            roll_number="1",
            gender="Male",
            current_year="First Year",
            current_semester=1,
            address="Test Address",
            department=self.department
        )
        self.subject = Subject.objects.create(
            name="Data Structures",
            code="CS101",
            semester=1,
            subject_type="THEORY",
            department=self.department
        )

    def test_login_admin(self):
        response = self.client.post("/api/login/", {
            "email": "admin@test.com",
            "password": "adminpassword"
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["role"], "Admin")

    def test_login_student_by_enrollment(self):
        response = self.client.post("/api/login/", {
            "email": "EN123456",
            "password": "studentpassword"
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["role"], "Student")

    def test_attendance_lifecycle(self):
        # 1. Teacher generates attendance code
        gen_res = self.client.post("/api/generate-attendance-code/", {
            "teacher_id": self.teacher.id,
            "subject_id": self.subject.id,
            "semester": 1,
            "attendance_type": "THEORY"
        })
        self.assertEqual(gen_res.status_code, 201)
        code = gen_res.data["code"]

        # 2. Student marks attendance
        join_res = self.client.post("/api/join-attendance/", {
            "student_id": self.student.id,
            "code": code
        })
        self.assertEqual(join_res.status_code, 201)

        # 3. Check attendance records
        att_res = self.client.get(f"/api/student-attendance/?student_id={self.student.id}&semester=1")
        self.assertEqual(att_res.status_code, 200)
        self.assertEqual(len(att_res.data["attendance"]), 1)
        self.assertEqual(att_res.data["attendance"][0]["present"], 1)

    def test_result_upsert(self):
        # 1. Post result
        res1 = self.client.post("/api/results/", {
            "student": self.student.id,
            "semester": 1,
            "percentage": 88.5
        })
        self.assertEqual(res1.status_code, 201)

        # 2. Post duplicate result (should update existing)
        res2 = self.client.post("/api/results/", {
            "student": self.student.id,
            "semester": 1,
            "percentage": 92.0
        })
        self.assertIn(res2.status_code, [200, 201])
        result = StudentResult.objects.get(student=self.student, semester=1)
        self.assertEqual(float(result.percentage), 92.0)

    def test_resilient_teacher_and_student_lookups(self):
        # Even if teacher ID is non-existent (e.g. 9999), but email is sent:
        gen_res = self.client.post("/api/generate-attendance-code/", {
            "teacher_id": 9999,
            "email": "teacher@test.com",
            "subject_id": self.subject.id,
            "semester": 1,
            "attendance_type": "THEORY"
        })
        self.assertEqual(gen_res.status_code, 201)
        code = gen_res.data["code"]

        # Even if student ID is non-existent (e.g. 8888), but enrollment_number is sent:
        join_res = self.client.post("/api/join-attendance/", {
            "student_id": 8888,
            "enrollment_number": "EN123456",
            "code": code
        })
        self.assertEqual(join_res.status_code, 201)
        self.assertEqual(join_res.data["student_id"], self.student.id)

    def test_holidays_crud(self):
        # 1. Create a holiday
        post_res = self.client.post("/api/holidays/", {
            "title": "Independence Day",
            "start_date": "2026-08-15",
            "end_date": "2026-08-15",
            "holiday_type": "GOVERNMENT_HOLIDAY",
            "description": "National Holiday"
        })
        self.assertEqual(post_res.status_code, 201)
        holiday_id = post_res.data["id"]

        # 2. List holidays
        get_res = self.client.get("/api/holidays/")
        self.assertEqual(get_res.status_code, 200)
        self.assertTrue(any(h["id"] == holiday_id for h in get_res.data))

        # 3. Delete holiday
        del_res = self.client.delete("/api/holidays/", {"id": holiday_id}, format="json")
        self.assertEqual(del_res.status_code, 200)

    def test_bulk_upload_students(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        csv_content = (
            "enrollment_number,roll_number,full_name,gender,current_year,current_semester,email,password,phone_number,address\n"
            "EN2026901,901,Aarav Sharma,Male,First Year,1,aarav.bulk@college.edu,pass123,9876543210,Pune Maharashtra\n"
            "EN2026902,902,Ananya Patil,Female,First Year,1,ananya.bulk@college.edu,pass123,9876543211,Kothrud Pune\n"
        )
        file = SimpleUploadedFile("students.csv", csv_content.encode("utf-8"), content_type="text/csv")
        res = self.client.post("/api/students/bulk-upload/", {
            "file": file,
            "department": self.department.id,
            "default_password": "welcome123"
        }, format="multipart")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["created_count"], 2)
        self.assertTrue(Student.objects.filter(enrollment_number="EN2026901").exists())

    def test_promote_students(self):
        # Create a second semester 1 student
        Student.objects.create(
            full_name="Promotee Test",
            email="promotee@test.com",
            password="pwd",
            enrollment_number="EN_PROMOTE_1",
            roll_number="99",
            gender="Female",
            current_year="First Year",
            current_semester=1,
            department=self.department
        )

        res = self.client.post("/api/students/promote-semester/", {
            "department_id": self.department.id,
            "from_semester": 1,
            "to_semester": 2
        })
        self.assertEqual(res.status_code, 200)
        self.student.refresh_from_db()
        self.assertEqual(self.student.current_semester, 2)
        self.assertEqual(self.student.current_year, "First Year")

    def test_update_profile(self):
        # 1. Update Admin profile
        res_admin = self.client.put("/api/profile/", {
            "id": self.admin.id,
            "role": "Admin",
            "name": "Super Administrator",
            "email": "superadmin@test.com"
        })
        self.assertEqual(res_admin.status_code, 200)
        self.admin.refresh_from_db()
        self.assertEqual(self.admin.email, "superadmin@test.com")

        # 2. Update Teacher profile
        res_teacher = self.client.put("/api/profile/", {
            "id": self.teacher.id,
            "role": "Teacher",
            "name": "Prof. John Doe",
            "email": "johndoe@test.com",
            "phone_number": "9998887776"
        })
        self.assertEqual(res_teacher.status_code, 200)
        self.teacher.refresh_from_db()
        self.assertEqual(self.teacher.full_name, "Prof. John Doe")
        self.assertEqual(self.teacher.phone_number, "9998887776")



