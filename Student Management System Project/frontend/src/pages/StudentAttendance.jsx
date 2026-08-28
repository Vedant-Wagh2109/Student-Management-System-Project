import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/studentAttendance.css";

function StudentAttendance() {
  const navigate = useNavigate();

  const user = useMemo(
    () => JSON.parse(localStorage.getItem("user") || "null"),
    []
  );

  useEffect(() => {
    if (!user?.role || user.role !== "Student") {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const currentSemester = String(user?.current_semester || 1);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attendanceTypeFilter, setAttendanceTypeFilter] = useState("THEORY");

  const userId = user?.id || "";
  const userEmail = user?.email || "";
  const userEnrollment = user?.enrollment_number || "";

  const fetchAttendance = useCallback(async () => {
    if (!userId && !userEmail && !userEnrollment) {
      setError("Student information not found. Please log in.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const emailParam = userEmail ? `&email=${encodeURIComponent(userEmail)}` : "";
      const enrollParam = userEnrollment ? `&enrollment_number=${encodeURIComponent(userEnrollment)}` : "";
      const response = await fetch(
        `http://127.0.0.1:8000/api/student-attendance/?student_id=${userId}&semester=${currentSemester}${emailParam}${enrollParam}`
      );

      const data = await response.json();

      if (!response.ok) {
        setAttendance([]);
        setError(data.error || "Failed to load attendance.");
        return;
      }

      if (data.student?.id && user && user.id !== data.student.id) {
        const updated = { ...user, id: data.student.id };
        localStorage.setItem("user", JSON.stringify(updated));
      }

      setAttendance(Array.isArray(data.attendance) ? data.attendance : []);
    } catch {
      setAttendance([]);
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, [currentSemester, userId, userEmail, userEnrollment]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const totalClasses = useMemo(() => {
    return attendance.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  }, [attendance]);

  const totalAttended = useMemo(() => {
    return attendance.reduce((sum, item) => sum + (Number(item.present) || 0), 0);
  }, [attendance]);

  const overallPercentage = useMemo(() => {
    if (!totalClasses) return 0;
    return Math.round((totalAttended / totalClasses) * 100);
  }, [totalAttended, totalClasses]);

  const chartColor = useMemo(() => {
    if (overallPercentage >= 75) return "#16a34a";
    if (overallPercentage >= 60) return "#d97706";
    return "#dc2626";
  }, [overallPercentage]);

  const attendanceStatus = useMemo(() => {
    if (totalClasses === 0) return { label: "No Sessions", class: "status-warning" };
    if (overallPercentage >= 75) return { label: "Good Standing (Eligible)", class: "status-good" };
    if (overallPercentage >= 60) return { label: "Needs Improvement", class: "status-warning" };
    return { label: "Defaulter (<75%)", class: "status-danger" };
  }, [overallPercentage, totalClasses]);

  const attendanceAdvice = useMemo(() => {
    if (totalClasses === 0) return null;
    if (overallPercentage >= 75) {
      const buffer = Math.floor((totalAttended - 0.75 * totalClasses) / 0.75);
      return {
        type: "good",
        text: buffer > 0
          ? `You have a safe buffer of ${buffer} class${buffer > 1 ? "es" : ""} you can afford to miss while staying above 75%.`
          : `Great job! Keep attending upcoming classes to maintain your 75% eligibility.`
      };
    } else {
      const needed = Math.ceil((0.75 * totalClasses - totalAttended) / 0.25);
      return {
        type: "danger",
        text: `You need to attend the next ${needed} consecutive class${needed > 1 ? "es" : ""} without absence to reach the 75% threshold.`
      };
    }
  }, [totalClasses, totalAttended, overallPercentage]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter((s) => s.type === attendanceTypeFilter);
  }, [attendance, attendanceTypeFilter]);

  const renderCard = (subject) => {
    const pct = Number(subject.percentage) || 0;
    const color = pct >= 75 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626";

    return (
      <div className="attendance-card" key={`${subject.subject_id}-${subject.type}`}>
        <div className="attendance-card-header">
          <div>
            <h3>{subject.name}</h3>
            <span className="attendance-subject-code">
              {subject.code} • {subject.type}
            </span>
          </div>
          <strong style={{ color }}>{pct}%</strong>
        </div>

        <div className="progress-container">
          <div
            className="attendance-progress-bar"
            style={{ width: `${Math.min(pct, 100)}%`, background: color }}
          />
        </div>

        <p>{subject.present} / {subject.total} classes attended</p>
      </div>
    );
  };

  return (
    <div className="student-attendance-page">
      <div className="student-header">
        <div>
          <h1>Student Attendance Dashboard</h1>
          <p>Track your semester attendance overview, analytics and subjects</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => navigate("/student/mark-attendance")}
            style={{ padding: "0.5rem 1rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 500 }}
          >
            📍 Mark Attendance
          </button>

          <button
            type="button"
            onClick={() => navigate("/profile")}
            style={{ padding: "0.5rem 1rem", background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer", fontWeight: 500 }}
          >
            👤 Profile
          </button>

          <button
            type="button"
            onClick={handleLogout}
            style={{ padding: "0.5rem 1rem", background: "#fee2e2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: "6px", cursor: "pointer", fontWeight: 500 }}
          >
            🚪 Logout
          </button>

          <div
            className="student-profile"
            onClick={() => navigate("/profile")}
            style={{ cursor: "pointer" }}
          >
            <div className="student-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
            <div>
              <h3>{user?.name || "Student"}</h3>
              <p>{user?.department_name || "Department"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="student-info-card">
        <div><span>Name</span><strong>{user?.name || "Not Available"}</strong></div>
        <div><span>Enrollment Number</span><strong>{user?.enrollment_number || "Not Available"}</strong></div>
        <div><span>Branch / Department</span><strong>{user?.department_name || "Not Available"}</strong></div>
        <div><span>Year / Active Semester</span><strong>{user?.current_year || "Year"} • Semester {currentSemester}</strong></div>
      </div>

      {error && <div className="attendance-message attendance-error">{error}</div>}

      {loading && <div className="attendance-message attendance-loading">Loading attendance analytics...</div>}

      {!loading && !error && (
        <>
          <div className="attendance-analytics-grid">
            <div className="attendance-pie-card">
              <h2>Overall Attendance</h2>
              <div className="pie-chart-container">
                <div
                  className="attendance-donut"
                  style={{
                    background: `conic-gradient(${chartColor} 0% ${overallPercentage}%, #e2e8f0 ${overallPercentage}% 100%)`
                  }}
                >
                  <div className="pie-inner-data">
                    <strong style={{ color: chartColor }}>{overallPercentage}%</strong>
                    <span>Semester {currentSemester}</span>
                  </div>
                </div>
              </div>
              <span className={`pie-status-badge ${attendanceStatus.class}`}>
                {attendanceStatus.label}
              </span>
            </div>

            <div className="attendance-stats-wrapper">
              <div className="stat-box">
                <span>Total Classes</span>
                <strong>{totalClasses}</strong>
                <small>Conducted in Semester {currentSemester}</small>
              </div>

              <div className="stat-box">
                <span>Classes Attended</span>
                <strong style={{ color: "#16a34a" }}>{totalAttended}</strong>
                <small>Recorded presence</small>
              </div>

              <div className="stat-box">
                <span>Classes Missed</span>
                <strong style={{ color: "#dc2626" }}>{Math.max(0, totalClasses - totalAttended)}</strong>
                <small>Absences recorded</small>
              </div>

              {attendanceAdvice && (
                <div className={`attendance-tip-card ${attendanceAdvice.type === "danger" ? "danger-tip" : "good-tip"}`}>
                  <span>{attendanceAdvice.type === "danger" ? "⚠️" : "💡"}</span>
                  <span>{attendanceAdvice.text}</span>
                </div>
              )}
            </div>
          </div>

          <section className="attendance-section">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <h2>Subject-wise Attendance (Semester {currentSemester})</h2>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setAttendanceTypeFilter("THEORY")}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: attendanceTypeFilter === "THEORY" ? "#2563eb" : "#fff",
                    color: attendanceTypeFilter === "THEORY" ? "#fff" : "#334155",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "0.82rem"
                  }}
                >
                  📖 Theory
                </button>
                <button
                  type="button"
                  onClick={() => setAttendanceTypeFilter("PRACTICAL")}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: attendanceTypeFilter === "PRACTICAL" ? "#2563eb" : "#fff",
                    color: attendanceTypeFilter === "PRACTICAL" ? "#fff" : "#334155",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "0.82rem"
                  }}
                >
                  🧪 Practical
                </button>
              </div>
            </div>

            {filteredAttendance.length === 0 ? (
              <div className="attendance-empty">
                No {attendanceTypeFilter !== "ALL" ? attendanceTypeFilter.toLowerCase() : ""} attendance recorded for Semester {currentSemester}.
              </div>
            ) : (
              <div className="attendance-grid">{filteredAttendance.map(renderCard)}</div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default StudentAttendance;