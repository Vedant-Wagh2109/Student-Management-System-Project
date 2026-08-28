from django.db import models


class Department(models.Model):
    department_name = models.CharField(
        max_length=100,
        unique=True
    )
    department_code = models.CharField(
        max_length=10,
        unique=True
    )

    def __str__(self):
        return self.department_name


class Subject(models.Model):
    SUBJECT_TYPES = [
        ("THEORY", "Theory"),
        ("PRACTICAL", "Practical"),
        ("BOTH", "Theory & Practical"),
    ]

    SEMESTER_CHOICES = [
        (1, "Semester 1"),
        (2, "Semester 2"),
        (3, "Semester 3"),
        (4, "Semester 4"),
        (5, "Semester 5"),
        (6, "Semester 6"),
    ]

    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name="subjects"
    )
    name = models.CharField(
        max_length=100
    )
    code = models.CharField(
        max_length=20,
        unique=True
    )
    semester = models.IntegerField(
        choices=SEMESTER_CHOICES
    )
    subject_type = models.CharField(
        max_length=20,
        choices=SUBJECT_TYPES,
        default="BOTH"
    )

    def __str__(self):
        return f"{self.name} ({self.code})"


class HOD(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15)
    password = models.CharField(max_length=100)

    department = models.OneToOneField(
        Department,
        on_delete=models.CASCADE
    )

    def __str__(self):
        return self.full_name


class Teacher(models.Model):
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=15)
    password = models.CharField(max_length=100)

    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE
    )

    def __str__(self):
        return self.full_name


class Student(models.Model):
    YEAR_CHOICES = [
        ("First Year", "First Year"),
        ("Second Year", "Second Year"),
        ("Third Year", "Third Year"),
    ]

    SEMESTER_CHOICES = [
        (1, "Semester 1"),
        (2, "Semester 2"),
        (3, "Semester 3"),
        (4, "Semester 4"),
        (5, "Semester 5"),
        (6, "Semester 6"),
    ]

    GENDER_CHOICES = [
        ("Male", "Male"),
        ("Female", "Female"),
        ("Other", "Other"),
    ]

    enrollment_number = models.CharField(
        max_length=20,
        unique=True
    )

    roll_number = models.CharField(
        max_length=20
    )

    full_name = models.CharField(
        max_length=100
    )

    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES
    )

    current_year = models.CharField(
        max_length=20,
        choices=YEAR_CHOICES
    )

    current_semester = models.IntegerField(
        choices=SEMESTER_CHOICES
    )

    email = models.EmailField(
        unique=True
    )

    phone_number = models.CharField(
        max_length=15,
        blank=True,
        null=True
    )

    address = models.TextField(
        blank=True,
        null=True
    )

    password = models.CharField(
        max_length=100
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE
    )

    def __str__(self):
        return f"{self.full_name} ({self.enrollment_number})"


class StudentResult(models.Model):
    SEMESTER_CHOICES = [
        (1, "Semester 1"),
        (2, "Semester 2"),
        (3, "Semester 3"),
        (4, "Semester 4"),
        (5, "Semester 5"),
        (6, "Semester 6"),
    ]

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="results"
    )

    semester = models.IntegerField(
        choices=SEMESTER_CHOICES
    )

    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["student", "semester"],
                name="unique_student_semester_result"
            )
        ]

    def __str__(self):
        return (
            f"{self.student.enrollment_number} - "
            f"Sem {self.semester} - "
            f"{self.percentage}%"
        )


class AttendanceSession(models.Model):
    ATTENDANCE_TYPES = [
        ("THEORY", "Theory"),
        ("PRACTICAL", "Practical"),
    ]

    teacher = models.ForeignKey(
        Teacher,
        on_delete=models.CASCADE,
        related_name="attendance_sessions"
    )

    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name="attendance_sessions"
    )

    semester = models.IntegerField(
        choices=Subject.SEMESTER_CHOICES
    )

    attendance_type = models.CharField(
        max_length=20,
        choices=ATTENDANCE_TYPES
    )

    code = models.CharField(
        max_length=6
    )

    date = models.DateField(
        auto_now_add=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    active = models.BooleanField(
        default=True
    )

    def __str__(self):
        return (
            f"{self.subject.code} - "
            f"Semester {self.semester} - "
            f"{self.attendance_type} - "
            f"{self.code}"
        )


class AttendanceRecord(models.Model):
    attendance_session = models.ForeignKey(
        AttendanceSession,
        on_delete=models.CASCADE,
        related_name="records"
    )

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name="attendance_records"
    )

    present = models.BooleanField(
        default=True
    )

    marked_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["attendance_session", "student"],
                name="unique_student_attendance"
            )
        ]

    def __str__(self):
        return (
            f"{self.student.enrollment_number} - "
            f"{self.attendance_session.subject.code} - "
            f"{self.attendance_session.attendance_type}"
        )


class CollegeHoliday(models.Model):
    HOLIDAY_TYPES = [
        ("GOVERNMENT_HOLIDAY", "Government / Public Holiday"),
        ("SEMESTER_BREAK", "Semester-End Break / Vacation"),
        ("FESTIVAL", "Festival / State Holiday"),
        ("COLLEGE_EVENT", "College Non-Instructional Event"),
    ]

    title = models.CharField(max_length=150)
    start_date = models.DateField()
    end_date = models.DateField()
    holiday_type = models.CharField(
        max_length=50,
        choices=HOLIDAY_TYPES,
        default="GOVERNMENT_HOLIDAY"
    )
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.start_date} to {self.end_date})"