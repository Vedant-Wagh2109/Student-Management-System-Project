import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

function AdminDashBoard() {
  const navigate = useNavigate();

  const user = useMemo(
    () => JSON.parse(localStorage.getItem("user") || "null"),
    []
  );

  const role = user?.role;

  useEffect(() => {
    if (!user) {
      navigate("/", { replace: true });
      return;
    }
    if (user.role === "Student") {
      navigate("/student-attendance", { replace: true });
    }
  }, [user, navigate]);

  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [academicTerm, setAcademicTerm] = useState(null);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentDateTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const formattedDate = currentDateTime.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const [selectedDepartment, setSelectedDepartment] = useState(
    role === "Admin" ? "all" : String(user?.department || "")
  );

  const [selectedYear, setSelectedYear] = useState("all");
  const [loading, setLoading] = useState(true);

  const years = [
    { value: "all", label: "All Years" },
    { value: "First Year", label: "First Year" },
    { value: "Second Year", label: "Second Year" },
    { value: "Third Year", label: "Third Year" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const fetchList = [
        fetch("http://127.0.0.1:8000/api/students/"),
        fetch("http://127.0.0.1:8000/api/teachers/"),
        fetch("http://127.0.0.1:8000/api/departments/"),
      ];

      if (role === "Admin") {
        fetchList.push(fetch("http://127.0.0.1:8000/api/academic-term/"));
      }

      const results = await Promise.all(fetchList);
      const studentResponse = results[0];
      const teacherResponse = results[1];
      const departmentResponse = results[2];
      const termResponse = results[3];

      const studentData = studentResponse.ok
        ? await studentResponse.json()
        : [];

      const teacherData = teacherResponse.ok
        ? await teacherResponse.json()
        : [];

      const departmentData = departmentResponse.ok
        ? await departmentResponse.json()
        : [];

      if (termResponse && termResponse.ok) {
        const termData = await termResponse.json();
        setAcademicTerm(termData);
      }

      setStudents(Array.isArray(studentData) ? studentData : []);
      setTeachers(Array.isArray(teacherData) ? teacherData : []);
      setDepartments(Array.isArray(departmentData) ? departmentData : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const getDepartmentId = (item) => {
    if (!item) return null;

    if (typeof item.department === "object" && item.department !== null) {
      return String(item.department.id);
    }

    if (item.department !== undefined && item.department !== null) {
      return String(item.department);
    }

    if (item.department_id !== undefined && item.department_id !== null) {
      return String(item.department_id);
    }

    return null;
  };

  const filteredStudents = useMemo(() => {
    let result = students;

    if (role !== "Admin") {
      result = result.filter(
        (student) => getDepartmentId(student) === String(user?.department)
      );
    } else if (selectedDepartment !== "all") {
      result = result.filter(
        (student) => getDepartmentId(student) === String(selectedDepartment)
      );
    }

    if (selectedYear !== "all") {
      result = result.filter(
        (student) => student.current_year === selectedYear
      );
    }

    return result;
  }, [students, selectedDepartment, selectedYear, role, user?.department]);

  const filteredTeachers = useMemo(() => {
    let result = teachers;

    if (role !== "Admin") {
      result = result.filter(
        (teacher) => getDepartmentId(teacher) === String(user?.department)
      );
    } else if (selectedDepartment !== "all") {
      result = result.filter(
        (teacher) => getDepartmentId(teacher) === String(selectedDepartment)
      );
    }

    return result;
  }, [teachers, selectedDepartment, role, user?.department]);

  const studentCount = filteredStudents.length;
  const teacherCount = filteredTeachers.length;
  const maximumStudents = selectedYear === "all" ? 180 : 60;
  const studentPercentage = Math.min((studentCount / maximumStudents) * 100, 100);

  const selectedDepartmentName =
    role === "Admin"
      ? selectedDepartment === "all"
        ? "All Departments"
        : departments.find(
            (department) => String(department.id) === String(selectedDepartment)
          )?.department_name || "Department"
      : user?.department_name || "Department";

  const selectedYearName =
    selectedYear === "all" ? "All Years" : selectedYear;

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div
          className="profile-section"
          onClick={() => navigate("/profile")}
        >
          <div className="profile-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
          </div>

          <div className="profile-info">
            <h3>{user?.name || "User"}</h3>
            <p>{role}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li className="nav-item active">
              🏠 Dashboard
            </li>

            {role === "Admin" && (
              <>
                <li
                  className="nav-item"
                  onClick={() => navigate("/manage-hod")}
                >
                  👨‍💼 Manage HOD
                </li>

                <li
                  className="nav-item"
                  onClick={() => navigate("/manage-holidays")}
                >
                  🏖️ Official Leaves
                </li>
              </>
            )}

            {(role === "Admin" || role === "HOD") && (
              <li
                className="nav-item"
                onClick={() => navigate("/manage-teacher")}
              >
                👨‍🏫 Faculty & Workload
              </li>
            )}

            {role === "HOD" && (
              <li
                className="nav-item"
                onClick={() => navigate("/manage-subject")}
              >
                📚 Manage Subject
              </li>
            )}

            {(role === "Admin" || role === "HOD" || role === "Teacher") && (
              <li
                className="nav-item"
                onClick={() => navigate("/manage-student")}
              >
                🎓 Manage Student
              </li>
            )}

            {role === "Teacher" && (
              <li
                className="nav-item"
                onClick={() => navigate("/teacher-attendance")}
              >
                📝 Attendance
              </li>
            )}

            <li
              className="nav-item logout-item"
              onClick={handleLogout}
            >
              🚪 Logout
            </li>
          </ul>
        </nav>
      </aside>

      <main className="main-content">
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user?.name}</h1>
            <p>College Management System & ERP</p>
          </div>

          <div className="dashboard-header-right">
            <div className="dashboard-time-badge">
              <span className="dashboard-time-text">🕒 {formattedTime}</span>
              <span className="dashboard-time-divider">•</span>
              <span className="dashboard-date-text">{formattedDate}</span>
            </div>
            <div className="role-badge">
              {role}
            </div>
          </div>
        </div>

        {role === "Admin" && academicTerm && (
          <div className="admin-academic-card">
            <div className="admin-academic-icon">
              {academicTerm.session_type === "WINTER_ODD" ? "❄️" : "☀️"}
            </div>
            <div className="admin-academic-info">
              <div className="admin-academic-title-row">
                <strong className="admin-academic-title">
                  {academicTerm.session_name}
                </strong>
                <span className="admin-academic-badge">
                  Academic Year {academicTerm.academic_year}
                </span>
              </div>
              <p className="admin-academic-sub">
                Active Term: <strong>{academicTerm.active_term_short}</strong>
              </p>
            </div>
          </div>
        )}

        <div className="filters-card">
          {role === "Admin" && (
            <div className="filter-group">
              <label htmlFor="department">Department</label>
              <select
                id="department"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.department_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group">
            <label htmlFor="year">Year</label>
            <select
              id="year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {years.map((year) => (
                <option key={year.value} value={year.value}>
                  {year.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-card">
            <div className="loading-spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        ) : (
          <>
            <div className="dashboard-info">
              <div>
                <span>Department</span>
                <strong>{selectedDepartmentName}</strong>
              </div>

              <div>
                <span>Year</span>
                <strong>{selectedYearName}</strong>
              </div>
            </div>

            {role === "Admin" ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon student-icon">
                    🎓
                  </div>

                  <div className="stat-content">
                    <span>Total Students</span>
                    <strong>{studentCount}</strong>
                    <small>
                      {selectedYear === "all" ? "Across all years" : selectedYear}
                    </small>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon teacher-icon">
                    👨‍🏫
                  </div>

                  <div className="stat-content">
                    <span>Total Faculty Members</span>
                    <strong>{teacherCount}</strong>
                    <small>Department faculty</small>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hod-dashboard-grid">
                <div className="student-chart-card">
                  <div className="card-heading">
                    <div>
                      <h2>Students</h2>
                      <p>{selectedDepartmentName} • {selectedYearName}</p>
                    </div>
                  </div>

                  <div className="pie-wrapper">
                    <div
                      className="student-pie"
                      style={{
                        background: `conic-gradient(#0284c7 0% ${studentPercentage}%, #e2e8f0 ${studentPercentage}% 100%)`,
                      }}
                    >
                      <div className="pie-center">
                        <strong>{studentCount}</strong>
                        <span>/ {maximumStudents}</span>
                      </div>
                    </div>
                  </div>

                  <div className="chart-footer">
                    <span>
                      <i className="legend-dot filled"></i>
                      Students
                    </span>

                    <span>
                      <i className="legend-dot remaining"></i>
                      Remaining
                    </span>
                  </div>
                </div>

                <div className="quick-stat-card">
                  <div className="quick-stat-icon">🎓</div>
                  <p>Department Students</p>
                  <h2>{studentCount}</h2>
                  <span>Maximum: {maximumStudents} students</span>

                  <div className="dash-progress-track">
                    <div
                      className="dash-progress-fill"
                      style={{ width: `${Math.max(studentPercentage, 2)}%` }}
                    ></div>
                  </div>

                  <strong>{studentPercentage.toFixed(1)}% occupied</strong>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashBoard;