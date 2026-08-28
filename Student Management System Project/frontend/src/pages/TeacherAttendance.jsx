import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/attendance.css";

function TeacherAttendance() {
  const navigate = useNavigate();

  const user = useMemo(() => JSON.parse(localStorage.getItem("user") || "null"), []);
  const userId = user?.id || "";
  const userEmail = user?.email || "";
  const userDepartment = user?.department || "";

  useEffect(() => {
    if (!user?.role || user.role !== "Teacher") {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const [activeTab, setActiveTab] = useState("take");

  const [semester, setSemester] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceType, setAttendanceType] = useState("");
  const [code, setCode] = useState("");
  const [activeDetails, setActiveDetails] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [expandedSession, setExpandedSession] = useState(null);

  const semesters = [1, 2, 3, 4, 5, 6];

  const loadSubjects = useCallback(async () => {
    if (!semester || (!userId && !userEmail)) {
      setSubjects([]);
      setSelectedSubject("");
      setAttendanceType("");
      setCode("");
      setActiveDetails(null);
      return;
    }

    setError("");
    setSelectedSubject("");
    setAttendanceType("");
    setCode("");
    setActiveDetails(null);

    try {
      const emailParam = userEmail ? `&email=${encodeURIComponent(userEmail)}` : "";
      const deptParam = userDepartment ? `&department=${userDepartment}` : "";
      const response = await fetch(
        `http://127.0.0.1:8000/api/teacher-attendance-subjects/?teacher_id=${userId}&semester=${semester}${emailParam}${deptParam}`
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setSubjects(data);
      } else {
        setError(data.error || "Unable to load subjects");
        setSubjects([]);
      }
    } catch {
      setError("Unable to connect to the backend.");
    }
  }, [semester, userId, userEmail, userDepartment]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const loadHistory = useCallback(async () => {
    if (!userId && !userEmail) return;
    setHistoryLoading(true);
    try {
      const emailParam = userEmail ? `&email=${encodeURIComponent(userEmail)}` : "";
      const deptParam = userDepartment ? `&department=${userDepartment}` : "";
      const response = await fetch(
        `http://127.0.0.1:8000/api/teacher-attendance-history/?teacher_id=${userId}${emailParam}${deptParam}`
      );
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setHistory(data);
      }
    } catch {
      console.error("Failed to load attendance history");
    } finally {
      setHistoryLoading(false);
    }
  }, [userId, userEmail, userDepartment]);

  useEffect(() => {
    if (activeTab === "history") {
      loadHistory();
    }
  }, [activeTab, loadHistory]);

  const handleSubjectChange = (e) => {
    const subjectId = e.target.value;

    setSelectedSubject(subjectId);
    setAttendanceType("");
    setCode("");
    setActiveDetails(null);
    setError("");

    const subject = subjects.find(
      (item) => String(item.id) === String(subjectId)
    );

    if (!subject) {
      return;
    }

    if (subject.subject_type === "THEORY") {
      setAttendanceType("THEORY");
    } else if (subject.subject_type === "PRACTICAL") {
      setAttendanceType("PRACTICAL");
    }
  };

  const getAttendanceOptions = () => {
    const subject = subjects.find(
      (item) => String(item.id) === String(selectedSubject)
    );

    if (!subject) {
      return [];
    }

    if (subject.subject_type === "THEORY") {
      return ["THEORY"];
    }

    if (subject.subject_type === "PRACTICAL") {
      return ["PRACTICAL"];
    }

    if (subject.subject_type === "BOTH") {
      return ["THEORY", "PRACTICAL"];
    }

    return [];
  };

  const generateCode = async () => {
    if (!semester) {
      alert("Please select a semester.");
      return;
    }

    if (!selectedSubject) {
      alert("Please select a subject.");
      return;
    }

    if (!attendanceType) {
      alert("Please select Theory or Practical.");
      return;
    }

    setLoading(true);
    setError("");
    setCode("");
    setCopied(false);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/generate-attendance-code/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            teacher_id: userId,
            email: userEmail,
            department: userDepartment,
            subject_id: selectedSubject,
            semester: semester,
            attendance_type: attendanceType,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setCode(data.code);
        setActiveDetails({
          subject: data.subject,
          subject_code: data.subject_code,
          semester: data.semester,
          attendance_type: data.attendance_type,
        });
      } else {
        setError(data.error || "Unable to generate attendance code.");
      }
    } catch {
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const endSession = () => {
    if (window.confirm("End this attendance session?")) {
      setCode("");
      setActiveDetails(null);
    }
  };

  const toggleSessionExpand = (sessionId) => {
    setExpandedSession(expandedSession === sessionId ? null : sessionId);
  };

  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <button
          className="attendance-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ←
        </button>

        <h1>Faculty Attendance Management</h1>
      </div>

      <div className="attendance-tabs">
        <button
          type="button"
          className={`attendance-tab-btn ${activeTab === "take" ? "active" : ""}`}
          onClick={() => setActiveTab("take")}
        >
          📍 Take Attendance (Live)
        </button>
        <button
          type="button"
          className={`attendance-tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          📜 Past Lecture & Practical Records
        </button>
      </div>

      {activeTab === "take" ? (
        <div className="attendance-card">
          <h2>Create Live Attendance Session</h2>

          <div className="attendance-form">
            <div className="attendance-field">
              <label>Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">Select Semester</option>
                {semesters.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="attendance-field">
              <label>Subject</label>
              <select
                value={selectedSubject}
                onChange={handleSubjectChange}
                disabled={!semester}
              >
                <option value="">
                  {semester ? "Select Subject" : "Select semester first"}
                </option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="attendance-field">
              <label>Attendance Type</label>
              <select
                value={attendanceType}
                onChange={(e) => setAttendanceType(e.target.value)}
                disabled={!selectedSubject}
              >
                <option value="">Select Type</option>
                {getAttendanceOptions().map((type) => (
                  <option key={type} value={type}>
                    {type === "THEORY" ? "Theory" : "Practical"}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="generate-code-button"
              onClick={generateCode}
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate 6-Digit Attendance Code"}
            </button>
          </div>

          {error && (
            <div className="attendance-error">
              {error}
            </div>
          )}

          {code && (
            <div className="attendance-code-box">
              <p>Active Attendance Code</p>
              <h3>{code}</h3>
              {activeDetails && (
                <p style={{ margin: "4px 0 12px", color: "#1e293b", fontSize: "0.85rem", textTransform: "none" }}>
                  <strong>{activeDetails.subject}</strong> ({activeDetails.subject_code}) • Sem {activeDetails.semester} • {activeDetails.attendance_type}
                </p>
              )}
              <span>Share this code with your students in class</span>

              <div className="attendance-code-actions">
                <button
                  type="button"
                  className="copy-code-btn"
                  onClick={copyCode}
                >
                  {copied ? "✓ Copied!" : "📋 Copy Code"}
                </button>

                <button
                  type="button"
                  className="end-session-btn"
                  onClick={endSession}
                >
                  🛑 End Session
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="attendance-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2>Classes Conducted & Student Attendance Records</h2>
            <button
              type="button"
              onClick={loadHistory}
              style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#f8fafc", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600 }}
            >
              🔄 Refresh Records
            </button>
          </div>

          {historyLoading ? (
            <p style={{ textAlign: "center", color: "#64748b", padding: "30px 0" }}>Loading conducted classes...</p>
          ) : history.length === 0 ? (
            <div style={{ textAlign: "center", color: "#64748b", padding: "40px 0" }}>
              <p style={{ fontSize: "1.05rem", fontWeight: 600 }}>No classes conducted yet.</p>
              <small>Generated attendance sessions will appear here with student attendee lists.</small>
            </div>
          ) : (
            <div className="history-sessions-list">
              {history.map((session) => {
                const isExpanded = expandedSession === session.session_id;
                return (
                  <div className="history-session-card" key={session.session_id}>
                    <div
                      className="history-session-header"
                      onClick={() => toggleSessionExpand(session.session_id)}
                    >
                      <div className="history-session-info">
                        <h3>{session.subject_name} ({session.subject_code})</h3>
                        <div className="history-meta-tags">
                          <span>📅 {session.date} • {session.created_time}</span>
                          <span>• Sem {session.semester}</span>
                          <span className={`history-badge ${session.attendance_type === "THEORY" ? "badge-theory" : "badge-practical"}`}>
                            {session.attendance_type}
                          </span>
                          <span>Code: <strong>{session.code}</strong></span>
                        </div>
                      </div>

                      <div className="history-session-stats">
                        <span className="history-present-count">
                          👥 {session.total_present} Student{session.total_present !== 1 ? "s" : ""} Present
                        </span>
                        <span className="history-expand-icon">
                          {isExpanded ? "▲ Hide" : "▼ View Attendees"}
                        </span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="history-attendees-section">
                        <h4>Students Who Attended ({session.total_present}):</h4>
                        {session.attendees.length === 0 ? (
                          <p className="empty-attendees">No students marked attendance for this class.</p>
                        ) : (
                          <div style={{ overflowX: "auto" }}>
                            <table className="attendees-table">
                              <thead>
                                <tr>
                                  <th>Roll No</th>
                                  <th>Enrollment Number</th>
                                  <th>Student Name</th>
                                  <th>Marked Time</th>
                                </tr>
                              </thead>
                              <tbody>
                                {session.attendees.map((student) => (
                                  <tr key={student.student_id}>
                                    <td><strong>{student.roll_number || "—"}</strong></td>
                                    <td>{student.enrollment_number}</td>
                                    <td>{student.name}</td>
                                    <td style={{ color: "#16a34a", fontWeight: 600 }}>✓ {student.marked_at}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TeacherAttendance;
