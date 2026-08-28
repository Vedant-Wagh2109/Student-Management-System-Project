import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/manageTeacher.css";

function ManageTeacher() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (!role || role === "Student" || role === "Teacher") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [activeTab, setActiveTab] = useState("list");
  const [teachers, setTeachers] = useState([]);
  const [workloadData, setWorkloadData] = useState([]);
  const [expandedTeacherId, setExpandedTeacherId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const loadTeachers = useCallback(async () => {
    try {
      let url = "http://127.0.0.1:8000/api/teachers/";
      if (role === "HOD" && user.department) {
        url += `?department=${user.department}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setTeachers(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [role, user.department]);

  const loadWorkload = useCallback(async () => {
    try {
      let url = "http://127.0.0.1:8000/api/teacher-lecture-summary/";
      if (role === "HOD" && user.department) {
        url += `?department=${user.department}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && data) {
        setWorkloadData(data.teachers || []);
      }
    } catch (error) {
      console.error(error);
    }
  }, [role, user.department]);

  useEffect(() => {
    loadTeachers();
    loadWorkload();
  }, [loadTeachers, loadWorkload]);

  const filteredTeachers = useMemo(() => {
    if (!searchTerm.trim()) return teachers;
    const term = searchTerm.toLowerCase().trim();
    return teachers.filter(
      (t) =>
        (t.full_name && t.full_name.toLowerCase().includes(term)) ||
        (t.email && t.email.toLowerCase().includes(term)) ||
        (t.phone_number && t.phone_number.includes(term))
    );
  }, [teachers, searchTerm]);

  const filteredWorkload = useMemo(() => {
    if (!searchTerm.trim()) return workloadData;
    const term = searchTerm.toLowerCase().trim();
    return workloadData.filter(
      (t) =>
        (t.name && t.name.toLowerCase().includes(term)) ||
        (t.email && t.email.toLowerCase().includes(term)) ||
        (t.department_name && t.department_name.toLowerCase().includes(term))
    );
  }, [workloadData, searchTerm]);

  const deleteTeacher = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher?")) {
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/teachers/",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        }
      );

      if (response.ok) {
        alert("Teacher deleted successfully");
        loadTeachers();
        loadWorkload();
      } else {
        const data = await response.json();
        console.error(data);
        alert("Failed to delete teacher");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="manage-teacher-page">
      <div className="manage-teacher-header">
        <button
          className="teacher-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back
        </button>

        <div style={{ flex: 1 }}>
          <h1>Faculty Management & Lecture Reports</h1>
          <p>
            {role === "HOD"
              ? "Department faculty, classes conducted & workload"
              : "All faculty members, classes taken & academic workload"}
          </p>
        </div>

        <input
          type="text"
          placeholder="🔍 Search faculty..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "10px",
            border: "1px solid #cbd5e1",
            outline: "none",
            fontSize: "0.9rem",
            minWidth: "200px"
          }}
        />

        <button
          className="add-teacher-button"
          onClick={() => navigate("/add-teacher")}
        >
          + Add Faculty
        </button>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          type="button"
          onClick={() => setActiveTab("list")}
          style={{
            padding: "10px 20px",
            borderRadius: "12px",
            border: "1px solid var(--line)",
            background: activeTab === "list" ? "linear-gradient(135deg, var(--primary), var(--accent))" : "white",
            color: activeTab === "list" ? "white" : "var(--secondary)",
            fontWeight: 700,
            fontSize: "0.92rem",
            cursor: "pointer",
            boxShadow: activeTab === "list" ? "0 4px 14px rgba(2, 132, 199, 0.25)" : "none"
          }}
        >
          📋 Faculty Directory
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("workload")}
          style={{
            padding: "10px 20px",
            borderRadius: "12px",
            border: "1px solid var(--line)",
            background: activeTab === "workload" ? "linear-gradient(135deg, var(--primary), var(--accent))" : "white",
            color: activeTab === "workload" ? "white" : "var(--secondary)",
            fontWeight: 700,
            fontSize: "0.92rem",
            cursor: "pointer",
            boxShadow: activeTab === "workload" ? "0 4px 14px rgba(2, 132, 199, 0.25)" : "none"
          }}
        >
          📊 Conducted Classes Tracker
        </button>
      </div>

      {activeTab === "list" ? (
        <div className="teacher-card">
          {loading ? (
            <div className="teacher-loading">Loading teachers...</div>
          ) : filteredTeachers.length === 0 ? (
            <div className="teacher-empty">
              <h2>No Teachers Found</h2>
              <p>{searchTerm ? "No teachers matching your search criteria." : "No teachers are currently available."}</p>
            </div>
          ) : (
            <div className="teacher-table-container">
              <table className="teacher-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Department</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTeachers.map((teacher) => (
                    <tr key={teacher.id}>
                      <td><strong>{teacher.full_name}</strong></td>
                      <td>{teacher.email}</td>
                      <td>{teacher.phone_number || "—"}</td>
                      <td>
                        {teacher.department_name || "—"}
                      </td>
                      <td>
                        <div className="teacher-actions">
                          <button
                            className="teacher-edit-button"
                            onClick={() =>
                              navigate(`/edit-teacher/${teacher.id}`)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="teacher-delete-button"
                            onClick={() => deleteTeacher(teacher.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {filteredWorkload.length === 0 ? (
            <div className="teacher-card" style={{ textAlign: "center", padding: "40px 20px" }}>
              <h2>No Lecture Data Available</h2>
              <p>Teachers have not generated attendance sessions yet.</p>
            </div>
          ) : (
            filteredWorkload.map((tw) => {
              const isExpanded = expandedTeacherId === tw.teacher_id;
              return (
                <div key={tw.teacher_id} className="teacher-card" style={{ padding: "22px 24px" }}>
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "16px",
                    flexWrap: "wrap"
                  }}>
                    <div>
                      <h2 style={{ margin: "0 0 4px", fontSize: "1.25rem", color: "var(--secondary)" }}>
                        {tw.name}
                      </h2>
                      <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                        {tw.email} • <strong>{tw.department_name}</strong>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                      <div style={{
                        background: "var(--primary-soft)",
                        padding: "8px 16px",
                        borderRadius: "12px",
                        textAlign: "center"
                      }}>
                        <span style={{ display: "block", fontSize: "0.7rem", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>
                          Total Classes Taken
                        </span>
                        <strong style={{ fontSize: "1.35rem", color: "var(--primary)" }}>
                          {tw.total_lectures_conducted}
                        </strong>
                      </div>

                      <div style={{
                        background: "#e0f2fe",
                        padding: "8px 14px",
                        borderRadius: "12px",
                        textAlign: "center"
                      }}>
                        <span style={{ display: "block", fontSize: "0.7rem", color: "#0369a1", textTransform: "uppercase", fontWeight: 700 }}>
                          Theory
                        </span>
                        <strong style={{ fontSize: "1.2rem", color: "#0284c7" }}>
                          {tw.theory_conducted}
                        </strong>
                      </div>

                      <div style={{
                        background: "#ccfbf1",
                        padding: "8px 14px",
                        borderRadius: "12px",
                        textAlign: "center"
                      }}>
                        <span style={{ display: "block", fontSize: "0.7rem", color: "#0f766e", textTransform: "uppercase", fontWeight: 700 }}>
                          Practical
                        </span>
                        <strong style={{ fontSize: "1.2rem", color: "#0d9488" }}>
                          {tw.practical_conducted}
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedTeacherId(isExpanded ? null : tw.teacher_id)}
                        style={{
                          padding: "10px 16px",
                          borderRadius: "10px",
                          border: "1px solid var(--line)",
                          background: isExpanded ? "var(--secondary)" : "#f8fafc",
                          color: isExpanded ? "white" : "var(--secondary)",
                          fontWeight: 700,
                          fontSize: "0.84rem",
                          cursor: "pointer"
                        }}
                      >
                        {isExpanded ? "▲ Hide Log" : "▼ View Lecture Log"}
                      </button>
                    </div>
                  </div>

                  {/* YEAR-WISE BREAKDOWN CARDS */}
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "14px",
                    marginTop: "18px"
                  }}>
                    {["First Year", "Second Year", "Third Year"].map((yr) => {
                      const data = tw.year_breakdown[yr] || { total: 0, theory: 0, practical: 0 };
                      return (
                        <div key={yr} style={{
                          padding: "12px 16px",
                          background: "#f8fafc",
                          borderRadius: "12px",
                          border: "1px solid var(--line)"
                        }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--secondary)" }}>
                              {yr}
                            </span>
                            <strong style={{ color: "var(--primary)", fontSize: "1.1rem" }}>
                              {data.total} <small style={{ fontSize: "0.74rem", color: "var(--muted)", fontWeight: 500 }}>classes</small>
                            </strong>
                          </div>
                          <div style={{ display: "flex", gap: "10px", marginTop: "6px", fontSize: "0.76rem", color: "var(--muted)" }}>
                            <span>📖 Theory: <strong>{data.theory}</strong></span>
                            <span>🧪 Practical: <strong>{data.practical}</strong></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* EXPANDED SESSIONS LOG WITH PUNE / IST TIMESTAMPS */}
                  {isExpanded && (
                    <div style={{
                      marginTop: "20px",
                      paddingTop: "16px",
                      borderTop: "1px solid var(--line)"
                    }}>
                      <h4 style={{ margin: "0 0 12px", fontSize: "0.85rem", color: "var(--secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                        Conducted Class History (Recent 15 sessions in IST)
                      </h4>

                      {tw.recent_sessions.length === 0 ? (
                        <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>No class records recorded yet.</p>
                      ) : (
                        <div style={{ overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                            <thead>
                              <tr style={{ background: "#f8fafc", color: "var(--muted)", fontSize: "0.74rem", textTransform: "uppercase" }}>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Date & Time (IST)</th>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Subject</th>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Year & Semester</th>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Type</th>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Code</th>
                                <th style={{ padding: "10px 12px", textAlign: "left" }}>Present</th>
                              </tr>
                            </thead>
                            <tbody>
                              {tw.recent_sessions.map((s) => (
                                <tr key={s.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                  <td style={{ padding: "10px 12px" }}>
                                    <strong>{s.date}</strong> <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>{s.time}</span>
                                  </td>
                                  <td style={{ padding: "10px 12px" }}>
                                    <strong>{s.subject_name}</strong> <small style={{ color: "var(--muted)" }}>({s.subject_code})</small>
                                  </td>
                                  <td style={{ padding: "10px 12px" }}>
                                    {s.year} • Sem {s.semester}
                                  </td>
                                  <td style={{ padding: "10px 12px" }}>
                                    <span style={{
                                      display: "inline-block",
                                      padding: "2px 8px",
                                      borderRadius: "6px",
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      background: s.type === "THEORY" ? "#e0f2fe" : "#ccfbf1",
                                      color: s.type === "THEORY" ? "#0369a1" : "#0f766e"
                                    }}>
                                      {s.type}
                                    </span>
                                  </td>
                                  <td style={{ padding: "10px 12px", fontFamily: "monospace", fontWeight: 700 }}>
                                    {s.code}
                                  </td>
                                  <td style={{ padding: "10px 12px", fontWeight: 700, color: "var(--success)" }}>
                                    {s.attendees_count} students
                                  </td>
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
            })
          )}
        </div>
      )}
    </div>
  );
}

export default ManageTeacher;