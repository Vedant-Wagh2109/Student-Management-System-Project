# 🎓 Student Management System (SMS)
### *A Full-Stack Academic & Real-Time Attendance Management Web Application*

[![React](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Django](https://img.shields.io/badge/Backend-Django%205%20%7C%20DRF-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Database](https://img.shields.io/badge/Database-SQLite3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-Academic%20%2F%20Open-blue.svg)](#)
[![Timezone](https://img.shields.io/badge/Timezone-Asia%2FKolkata%20(IST)-orange)](#)

---

## 📌 1. Project Title
**Student Management System (SMS) & Live Attendance Portal**  
An enterprise-grade academic administration platform designed for colleges, polytechnics, and universities to streamline student lifecycle operations, department governance, curriculum management, automated semester progression, and OTP-based lecture attendance.

---

## 📖 2. Project Overview
The **Student Management System** provides an end-to-end digital ecosystem connecting College Administrators, Heads of Departments (HODs), Faculty Members, and Students under a single unified web platform.

Traditional college record management suffers from scattered spreadsheets, manual paper-based attendance registers, time-consuming semester promotions, and lack of real-time attendance analytics for students. This application resolves these challenges with:
- **Centralized Administration:** Department-level and college-level oversight.
- **Dynamic 6-Digit OTP Attendance:** Real-time generation of secure lecture codes with instant validation.
- **Automatic Holiday & Sunday Lock:** Automated calendar validation preventing attendance generation or marking during non-instructional days.
- **Bulk Data Tools:** CSV batch ingestion and instant semester promotion engines.
- **Visual Analytics:** Interactive student attendance donuts, aggregate marks calculation, and teacher lecture summaries.

---

## ✨ 3. Main Features

- 🔐 **Multi-Role Single Sign-On (SSO):** Intelligent login portal recognizing Super Admins, HODs, Teachers, and Students through a single form with automatic role-based dashboard redirection.
- ⚡ **Dynamic 6-Digit OTP Attendance:** Teachers generate unique 6-digit numerical codes for Theory or Practical sessions; students join from their mobile devices within seconds.
- 🛡️ **Sunday & Holiday Lock System:** Backend calendar intelligence that locks attendance sessions on Sundays and official holidays (Government holidays, Semester breaks, Festivals, College events).
- 📅 **Academic Term Intelligence:** Automatic detection of current academic terms (Winter Odd Session: Sem 1, 3, 5 vs. Summer Even Session: Sem 2, 4, 6) anchored to Indian Standard Time (`Asia/Kolkata`).
- 📁 **CSV Bulk Student Registration:** Upload hundreds of students at once via CSV with validation, automated password generation, and detailed error reports.
- 🚀 **Batch Semester Promotion Engine:** Promotes entire student batches from Semester $N$ to Semester $N+1$ (with automatic academic year updates from First Year $\rightarrow$ Second Year $\rightarrow$ Third Year) in a single click.
- 📊 **Comprehensive Student Academic Profile:** Tracks Semester 1 through Semester 6 marks percentages, dynamically computes cumulative overall aggregates, and awards performance classifications (Distinction, First Class, Second Class, Pass Class).
- 📈 **Student Attendance Dashboard & Analytics:** Dynamic SVG donut chart displaying real-time attendance percentages, theory/practical breakdown, and automated status alerts (Good $\ge 75\%$, Warning $60-74\%$, Critical $< 60\%$).
- 👨‍🏫 **Faculty Lecture Tracking:** Executive analytics displaying total lectures conducted, theory vs. practical distribution, semester breakdown, and historical attendee logs.
- 📚 **Curriculum & Subject Management:** Manage subjects across departments and semesters (1 to 6) with support for Theory, Practical, or Combined course types.
- 📱 **Fully Responsive UI:** Glassmorphism UI crafted with CSS variables, responsive CSS grids, and mobile breakpoints that adapt smoothly across smartphones, tablets, laptops, and desktops.

---

## 👥 4. User Roles and Permissions

| Role | Access Level | Key Capabilities & Permissions |
| :--- | :--- | :--- |
| **👑 Super Admin** | **Institution-Wide** | • Full system administration across all departments.<br>• Appoint & manage Heads of Departments (HODs).<br>• Manage all Teachers, Students, Subjects, and Academic Holidays.<br>• View institution-wide lecture statistics and teacher summaries.<br>• Perform bulk student onboarding and batch semester promotions. |
| **🏢 Head of Department (HOD)** | **Department-Scoped** | • Manage faculty members, students, and subjects within their department.<br>• Add and edit student marks and view comprehensive profiles.<br>• View department-specific lecture statistics and faculty attendance performance.<br>• Access student bulk upload and promotion utilities for their department. |
| **👨‍🏫 Teacher / Faculty** | **Classroom / Lecture** | • Access assigned subjects and semesters.<br>• Generate dynamic 6-digit OTP attendance codes for Theory and Practical lectures.<br>• View active attendees in real time and close attendance sessions.<br>• Inspect past lecture history and attendance logs. |
| **🎓 Student** | **Personal Profile** | • View personal profile, department details, and enrolled semester.<br>• Enter 6-digit dynamic attendance codes to mark lecture attendance.<br>• View interactive visual attendance analytics and subject-wise breakdown.<br>• Inspect semester-wise results and overall academic aggregate. |

---

## 🛠️ 5. Technologies Used

### Frontend Architecture
- **Framework:** [React 19](https://react.dev/) (Vite Build Tool)
- **Routing:** [React Router DOM v7](https://reactrouter.com/) (Browser routing & route guards)
- **HTTP Client:** [Axios](https://axios-http.com/) & Native Fetch API
- **Icons:** [React Icons](https://react-icons.github.io/react-icons/) (FontAwesome, Material Icons)
- **Styling:** Custom Vanilla CSS Design System with CSS variables, Glassmorphism, CSS Grid, Flexbox, and [Bootstrap 5](https://getbootstrap.com/) utility integration
- **Responsive Design:** Fluid typography (`clamp()`), mobile breakpoints (`1024px`, `800px`, `720px`, `600px`, `500px`)

### Backend Architecture
- **Framework:** [Django 5+](https://www.djangoproject.com/) (Python Web Framework)
- **API Engine:** [Django REST Framework (DRF)](https://www.django-rest-framework.org/) (`@api_view`, `ModelSerializer`)
- **CORS Handling:** `django-cors-headers`
- **Timezone Management:** `django.utils.timezone` (`Asia/Kolkata` - IST)
- **File & Data Processing:** Built-in Python `csv`, `io`, `random` modules

### Database
- **Engine:** SQLite3 (`db.sqlite3` via Django ORM)
- **Schema Design:** Relational model with foreign keys, unique constraints, and cascade policies

---

## 🏗️ 6. Frontend Structure

```
frontend/
├── public/                 # Static public assets
├── src/
│   ├── assets/             # Images, SVGs, and brand assets
│   ├── components/         # Reusable UI component modules
│   ├── layouts/            # Layout wrappers
│   ├── pages/              # Primary application views (16 modules)
│   │   ├── Login.jsx                 # Unified multi-role login portal
│   │   ├── AdminDashBoard.jsx        # Executive dashboard & metrics
│   │   ├── ManageStudent.jsx         # Student table, search & bulk tools
│   │   ├── AddStudent.jsx            # Individual student registration form
│   │   ├── StudentDetails.jsx        # Detailed profile, marksheet & analytics
│   │   ├── ManageTeacher.jsx         # Faculty directory & actions
│   │   ├── AddTeacher.jsx            # Faculty creation form
│   │   ├── EditTeacher.jsx           # Faculty edit form
│   │   ├── ManageHOD.jsx             # Department HOD assignments
│   │   ├── ManageSubject.jsx         # Curriculum & subject registry
│   │   ├── ManageHolidays.jsx        # Academic holiday scheduler
│   │   ├── Profile.jsx               # User profile & password changer
│   │   ├── TeacherAttendance.jsx     # Faculty attendance generation & logs
│   │   ├── StudentAttendance.jsx     # Student attendance visual dashboard
│   │   ├── StudentMarkAttendance.jsx # Student 6-digit code entry interface
│   │   └── JoinAttendance.jsx        # Quick attendance joining portal
│   ├── styles/             # Dedicated page stylesheets
│   │   ├── dashboard.css             # Dashboard metrics, cards & sidebar
│   │   ├── student.css               # Student directory, forms & marksheets
│   │   ├── manageTeacher.css         # Faculty tables & form layouts
│   │   ├── hod.css                   # HOD management & holiday calendar
│   │   ├── subject.css               # Subject curriculum cards & forms
│   │   ├── attendance.css            # Faculty attendance console & history
│   │   ├── studentAttendance.css     # Donut chart & subject progress bars
│   │   ├── studentMarkAttendance.css # Mobile code entry container
│   │   ├── joinAttendance.css        # Quick join card styles
│   │   ├── profile.css               # User settings & security forms
│   │   └── login.css                 # Login glassmorphic layout
│   ├── App.jsx             # Root router configuration
│   ├── App.css             # Root utility classes
│   ├── index.css           # Global tokens, fonts, theme colors
│   └── main.jsx            # React root DOM mount
├── index.html              # HTML5 entry with viewport meta tags
├── package.json            # NPM scripts & dependencies
└── vite.config.js          # Vite build configuration
```

---

## ⚙️ 7. Backend Structure

```
backend/
├── config/                 # Core Django project configuration
│   ├── __init__.py
│   ├── asgi.py             # ASGI entry point
│   ├── settings.py         # App settings, DB, CORS, Timezone
│   ├── urls.py             # Root URL routing to accounts.urls
│   └── wsgi.py             # WSGI entry point
├── accounts/               # Main application app
│   ├── migrations/         # Django schema migrations
│   ├── admin.py            # Django Admin registrations
│   ├── apps.py             # App configuration
│   ├── models.py           # 8 core relational database models
│   ├── serializers.py      # DRF ModelSerializers with computed fields
│   ├── tests.py            # Unit & integration test suites
│   ├── urls.py             # 20 REST API endpoints
│   └── views.py            # Business logic, bulk upload, attendance calculations
├── db.sqlite3              # Relational SQLite database file
└── manage.py               # Django administrative CLI
```

---

## 🗄️ 8. Database Information

```mermaid
erDiagram
    DEPARTMENT ||--o{ SUBJECT : "offers"
    DEPARTMENT ||--o| HOD : "headed by"
    DEPARTMENT ||--o{ TEACHER : "employs"
    DEPARTMENT ||--o{ STUDENT : "enrolls"
    
    STUDENT ||--o{ STUDENT_RESULT : "has"
    STUDENT ||--o{ ATTENDANCE_RECORD : "marks"
    
    TEACHER ||--o{ ATTENDANCE_SESSION : "conducts"
    SUBJECT ||--o{ ATTENDANCE_SESSION : "for"
    ATTENDANCE_SESSION ||--o{ ATTENDANCE_RECORD : "records"
    
    COLLEGE_HOLIDAY {
        string title
        date start_date
        date end_date
        string holiday_type
    }
```

### Database Tables & Descriptions

1. **`Department` (`accounts_department`):**
   - `id`: Primary key.
   - `department_name`: Name of the department (e.g., *Computer Engineering*).
   - `department_code`: Short abbreviation (e.g., *CO*, *IT*, *ME*).

2. **`Subject` (`accounts_subject`):**
   - `name`, `code`, `semester` (1 to 6), `subject_type` (`THEORY`, `PRACTICAL`, `BOTH`).
   - `department`: Foreign Key $\rightarrow$ `Department`.

3. **`HOD` (`accounts_hod`):**
   - `full_name`, `email` (Unique), `phone_number`, `password`.
   - `department`: One-to-One Link $\rightarrow$ `Department`.

4. **`Teacher` (`accounts_teacher`):**
   - `full_name`, `email` (Unique), `phone_number`, `password`.
   - `department`: Foreign Key $\rightarrow$ `Department`.

5. **`Student` (`accounts_student`):**
   - `enrollment_number` (Unique PK identifier), `roll_number`, `full_name`, `gender`, `current_year` (*First/Second/Third Year*), `current_semester` (1 to 6), `email` (Unique), `phone_number`, `address`, `password`.
   - `department`: Foreign Key $\rightarrow$ `Department`.

6. **`StudentResult` (`accounts_studentresult`):**
   - `student`: Foreign Key $\rightarrow$ `Student`.
   - `semester` (1 to 6), `percentage` (Decimal).
   - **Constraint:** `UniqueConstraint(student, semester)` prevents duplicate semester mark records.

7. **`AttendanceSession` (`accounts_attendancesession`):**
   - `teacher`: Foreign Key $\rightarrow$ `Teacher`.
   - `subject`: Foreign Key $\rightarrow$ `Subject`.
   - `semester`, `attendance_type` (`THEORY` / `PRACTICAL`), `code` (6-digit dynamic OTP string), `date`, `created_at`, `active` (Boolean).

8. **`AttendanceRecord` (`accounts_attendancerecord`):**
   - `attendance_session`: Foreign Key $\rightarrow$ `AttendanceSession`.
   - `student`: Foreign Key $\rightarrow$ `Student`.
   - `present`: Boolean (Default: True), `marked_at`: DateTime.
   - **Constraint:** `UniqueConstraint(attendance_session, student)` prevents duplicate attendance submission.

9. **`CollegeHoliday` (`accounts_collegeholiday`):**
   - `title`, `start_date`, `end_date`, `holiday_type` (`GOVERNMENT_HOLIDAY`, `SEMESTER_BREAK`, `FESTIVAL`, `COLLEGE_EVENT`), `description`.

---

## 📦 9. Main Modules

### 1. Unified Authentication & Profile Management
- Direct email/enrollment matching across `User` (Admin), `HOD`, `Teacher`, and `Student` models.
- Secure password updates and profile data modification.

### 2. Department & HOD Management
- Creation of academic departments and 1-to-1 appointment of Head of Departments.
- Real-time department filtering across all dashboards.

### 3. Student Lifecycle & Academic Marksheet Module
- Single student manual entry with automatic validation.
- **Bulk CSV Upload:** Automated ingestion parsing headers, mapping semester to year, and generating credentials.
- **Semester Batch Promotion:** One-click batch progression of cohorts to higher semesters.
- **Semester Marksheet & Aggregates:** Records Sem 1-6 percentages, auto-calculates cumulative average, and displays performance badges.

### 4. Faculty & Subject Curriculum Module
- Faculty directory management with department assignment.
- Subject catalogue by department and semester with support for Theory, Practical, or Combined courses.

### 5. Dynamic Attendance & Lecture Tracking Module
- Faculty lecture creation with random 6-digit OTP generation.
- Real-time student join verification and duplicate checks.
- Faculty lecture summaries displaying theory/practical counts and attendee rosters.

### 6. Academic Calendar & Holiday Intelligence Module
- Management of official non-instructional holidays.
- Backend automated rules enforcing attendance locks on Sundays and scheduled holidays.

---

## 🕒 10. Attendance System Explanation

```
┌─────────────────┐       1. Select Subject & Type (Theory/Practical)      ┌─────────────────────────┐
│                 │ ─────────────────────────────────────────────────────> │                         │
│ Teacher Console │                                                        │ Django Backend Engine   │
│                 │ <───────────────────────────────────────────────────── │                         │
└─────────────────┘       2. Generates 6-Digit OTP (e.g. "849201")         └─────────────────────────┘
                                                                                        │
                                                                   3. Checks Sunday / Holiday Locks
                                                                   4. Activates Session in DB
                                                                                        │
┌─────────────────┐       5. Enters 6-Digit Code via Mobile Portal         ┌─────────────────────────┐
│                 │ ─────────────────────────────────────────────────────> │                         │
│ Student Portal  │                                                        │ Verification:           │
│                 │ <───────────────────────────────────────────────────── │ • Code is Active        │
└─────────────────┘       6. Attendance Confirmed & Donut Chart Updated    │ • Department Matches    │
                                                                           │ • Semester Matches      │
                                                                           │ • Not Marked Already    │
                                                                           └─────────────────────────┘
```

### Detailed Attendance Workflow:
1. **Initiation:** The faculty selects their assigned Department, Semester, and Subject, and chooses the Lecture Type (*Theory* or *Practical*).
2. **Calendar Verification:** The backend checks the current date:
   - If today is **Sunday**, code generation is blocked (`Today is Sunday - Weekly Off`).
   - If today falls within an active **Holiday / Vacation Break**, generation is locked with the holiday title.
3. **Session Creation:** Any previous active session for that subject/semester is marked inactive, and a fresh **6-digit random code** (e.g., `582914`) is generated and displayed on the teacher's screen.
4. **Student Submission:** Students log in from their mobile devices, navigate to **Mark Attendance**, and input the 6-digit code.
5. **Strict Backend Validations:**
   - **Code Validity:** Verifies the session code exists and is currently active.
   - **Department Check:** Ensures student department matches the subject's department.
   - **Semester Check:** Confirms the student is currently enrolled in that subject's semester.
   - **Duplicate Prevention:** Unique constraint guarantees a student cannot mark attendance more than once per session.
6. **Analytics Re-Calculation:** Student's attendance percentage is recalculated immediately:
   $$\text{Attendance \%} = \left( \frac{\text{Total Present Sessions}}{\text{Total Conducted Sessions}} \right) \times 100$$

---

## 🔑 11. Student Login and Authentication

### Authentication Workflow
The system features a **Unified Login Portal** at `/`:
- **Input Identifier:** Students can enter either their **Email Address** or their **Enrollment Number** alongside their password.
- **Verification:** The backend searches across Admin, HOD, Teacher, and Student tables to authenticate credentials.
- **Session Persistence:** On successful login, user metadata (ID, role, name, email, department, current semester, enrollment number) is stored in the browser's `localStorage`.
- **Role Redirection:**
  - `Admin` $\rightarrow$ `/dashboard`
  - `HOD` $\rightarrow$ `/dashboard`
  - `Teacher` $\rightarrow$ `/teacher-attendance`
  - `Student` $\rightarrow$ `/student-attendance`

---

## 📂 12. Project Folder Structure

```
Student Management System Project/
├── backend/
│   ├── accounts/
│   │   ├── migrations/
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── tests.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── config/
│   │   ├── asgi.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── db.sqlite3
│   └── manage.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🚀 13. How to Run the Project Locally

### Prerequisites
- **Python:** Version 3.10+ installed ([python.org](https://www.python.org/))
- **Node.js:** Version 18+ and `npm` installed ([nodejs.org](https://nodejs.org/))
- **Git:** Installed on your system

---

## 🐍 14. Backend Setup Commands

1. **Navigate to the `backend` directory:**
   ```bash
   cd backend
   ```

2. **Create and activate a Python Virtual Environment:**
   - On Windows (PowerShell / Command Prompt):
     ```bash
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - On Linux / macOS:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install backend dependencies:**
   ```bash
   pip install django djangorestframework django-cors-headers
   ```

4. **Apply database migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **(Optional) Create a Super Admin account:**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start the Django development server:**
   ```bash
   python manage.py runserver 127.0.0.1:8000
   ```
   *The backend REST API will now be accessible at `http://127.0.0.1:8000/api/`.*

---

## ⚛️ 15. Frontend Setup Commands

1. **Open a new terminal and navigate to the `frontend` directory:**
   ```bash
   cd frontend
   ```

2. **Install Node.js packages:**
   ```bash
   npm install
   ```

3. **Start the Vite development server:**
   ```bash
   npm run dev
   ```
   *The frontend application will start at `http://localhost:5173/`.*

---

## 🌐 16. API Overview

All backend endpoints are prefixed with `/api/` and return standard JSON responses.

| HTTP Method | Endpoint | Description | Permitted Roles |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login/` | Unified login with identifier & password | All Users |
| `PUT / POST` | `/api/change-password/` | Change password for current authenticated user | All Users |
| `PUT / POST` | `/api/profile/` | Update profile information (name, email, phone) | All Users |
| `GET` | `/api/academic-term/` | Current academic session (Winter/Summer), IST timestamp, and Sunday/Holiday lock status | All Users |
| `GET / POST / DEL`| `/api/holidays/` | Retrieve, add, or delete college holidays & vacation breaks | Admin / HOD |
| `GET / POST` | `/api/departments/` | List all departments or create a new department | Admin / HOD |
| `GET / POST / PUT / DEL` | `/api/hods/` | Retrieve, create, update, or remove HOD records | Admin |
| `GET / POST / PUT / DEL` | `/api/teachers/` | List, register, modify, or delete faculty members | Admin / HOD |
| `GET / POST / PUT / DEL` | `/api/students/` | List students (filterable by Dept & Year), register, update, delete | Admin / HOD |
| `POST` | `/api/students/bulk-upload/`| Upload student roster in bulk via CSV file | Admin / HOD |
| `POST` | `/api/students/promote-semester/`| Batch promote cohort from Semester $X$ to Semester $Y$ | Admin / HOD |
| `GET / PUT` | `/api/students/<enrollment>/` | Get detailed student profile or update records | Admin / HOD / Teacher |
| `GET` | `/api/students/<enrollment>/results/` | Fetch Semester 1 to 6 marksheet history | Admin / HOD / Teacher / Student |
| `GET / POST / PUT / DEL` | `/api/results/` | Record or edit semester percentage results | Admin / HOD |
| `GET / POST / PUT / DEL` | `/api/subjects/` | Manage subject catalogue by department and semester | Admin / HOD |
| `GET` | `/api/teacher-attendance-subjects/`| Get teacher's department subjects for chosen semester | Teacher |
| `POST` | `/api/generate-attendance-code/` | Generate dynamic 6-digit OTP attendance session | Teacher |
| `GET` | `/api/teacher-attendance-history/`| View teacher's past lecture sessions & attendee lists | Teacher |
| `GET` | `/api/teacher-lecture-summary/` | Aggregate lecture stats across faculty & departments | Admin / HOD |
| `POST` | `/api/join-attendance/` | Submit 6-digit OTP code to mark lecture attendance | Student |
| `GET` | `/api/student-attendance/` | Get student attendance metrics & subject-wise status | Student |

---

## 📸 17. Screenshots Section

*(You can replace the placeholders below with actual screenshots of your running application)*

| View | Screenshot Placeholder |
| :--- | :--- |
| **Unified Login Portal** | ![Login Portal](https://via.placeholder.com/800x450.png?text=Unified+Login+Portal+Screenshot) |
| **Admin & HOD Dashboard** | ![Admin Dashboard](https://via.placeholder.com/800x450.png?text=Admin+Executive+Dashboard+Screenshot) |
| **Student Management & Bulk CSV Upload** | ![Student Management](https://via.placeholder.com/800x450.png?text=Manage+Students+and+CSV+Upload) |
| **Student Academic Marksheet & Details** | ![Student Details](https://via.placeholder.com/800x450.png?text=Student+Profile+and+Semester+Results) |
| **Teacher Live Attendance OTP Console** | ![Teacher Attendance](https://via.placeholder.com/800x450.png?text=Teacher+Dynamic+Code+Generation) |
| **Student Visual Attendance Donut Dashboard** | ![Student Attendance](https://via.placeholder.com/800x450.png?text=Student+Attendance+Donut+and+Metrics) |
| **Student Mobile Mark Attendance** | ![Mark Attendance](https://via.placeholder.com/800x450.png?text=Student+6-Digit+Code+Entry+Portal) |

---

## 🔮 18. Future Improvements

- 📷 **QR Code Scanner Integration:** Enable real-time dynamic QR code scanning alongside numerical OTP codes for even faster attendance check-ins.
- 📄 **Automated PDF Marksheet & Attendance Reports:** One-click export of student transcripts, semester marksheets, and official monthly attendance registers.
- 📧 **Automated Defaulter Alerts (Email / SMS):** Automated alert notifications dispatched to students and parents when attendance falls below the mandatory 75% threshold.
- 📊 **Timetable & Routine Scheduler:** Interactive weekly lecture timetable scheduling for teachers and classes.
- ☁️ **Cloud Database Deployment:** Ready migration configurations for PostgreSQL on cloud providers (AWS RDS, Supabase, Neon).

---

## 👨‍💻 19. Developer & Author Section

- **Project Name:** Student Management System (SMS)
- **Developed For:** Academic Project / College Submission / Internship Portfolio
- **Domain:** Web Development & Academic Enterprise Automation
- **Stack:** React 19 (Vite) + Django REST Framework + SQLite3

---
*Built with passion for modern, responsive, and efficient academic management.* 🚀
