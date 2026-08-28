import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/student.css";

function StudentDetails() {
  const { enrollmentNumber } = useParams();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (!role || role === "Student") {
      navigate("/student-attendance", { replace: true });
    }
  }, [role, navigate]);

  const [student, setStudent] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [departments, setDepartments] = useState([]);
  const [editingResult, setEditingResult] = useState(null);
  const [resultPercentage, setResultPercentage] = useState("");
  const [savingResult, setSavingResult] = useState(false);

  const [attendanceData, setAttendanceData] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceFilter, setAttendanceFilter] = useState("ALL");

  const canManageCredentials = role === "Admin" || role === "HOD";

  const loadStudent = useCallback(async () => {
    try {
      const studentResponse = await fetch(
        `http://127.0.0.1:8000/api/students/${enrollmentNumber}/`
      );

      const resultResponse = await fetch(
        `http://127.0.0.1:8000/api/students/${enrollmentNumber}/results/`
      );

      const studentData = await studentResponse.json();
      const resultData = await resultResponse.json();

      if (studentResponse.ok) {
        setStudent(studentData);
        setFormData({
          ...studentData,
          new_password: "",
        });
      }

      if (resultResponse.ok && Array.isArray(resultData)) {
        setResults(resultData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [enrollmentNumber]);

  const loadDepartments = useCallback(async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/departments/"
      );

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setDepartments(data);
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadAttendance = useCallback(async () => {
    if (!enrollmentNumber || !student?.current_semester) return;
    setAttendanceLoading(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/student-attendance/?enrollment_number=${encodeURIComponent(enrollmentNumber)}&semester=${student.current_semester}`
      );
      const data = await response.json();
      if (response.ok && Array.isArray(data.attendance)) {
        setAttendanceData(data.attendance);
      } else {
        setAttendanceData([]);
      }
    } catch {
      setAttendanceData([]);
    } finally {
      setAttendanceLoading(false);
    }
  }, [enrollmentNumber, student?.current_semester]);

  useEffect(() => {
    loadStudent();
    loadDepartments();
  }, [loadStudent, loadDepartments]);

  useEffect(() => {
    if (student?.current_semester) {
      loadAttendance();
    }
  }, [student?.current_semester, loadAttendance]);

  const academicStats = useMemo(() => {
    const validResults = results.filter((r) => r.percentage !== null && r.percentage !== undefined && !isNaN(Number(r.percentage)));
    if (validResults.length === 0) {
      return { avgPercentage: 0, cgpa: "0.0", count: 0, grade: "Pending" };
    }
    const total = validResults.reduce((sum, r) => sum + Number(r.percentage), 0);
    const avg = total / validResults.length;
    const cgpa = (avg / 9.5).toFixed(2);
    
    let grade = "Pass";
    let gradeClass = "status-good";
    if (avg >= 75) {
      grade = "Distinction";
      gradeClass = "status-good";
    } else if (avg >= 60) {
      grade = "First Class";
      gradeClass = "status-good";
    } else if (avg >= 50) {
      grade = "Second Class";
      gradeClass = "status-warning";
    } else {
      grade = "Pass";
      gradeClass = "status-warning";
    }

    return {
      avgPercentage: avg.toFixed(1),
      cgpa: Math.min(10, Number(cgpa)).toFixed(2),
      count: validResults.length,
      grade,
      gradeClass,
    };
  }, [results]);

  const filteredAttendance = useMemo(() => {
    if (attendanceFilter === "ALL") return attendanceData;
    return attendanceData.filter((item) => item.type === attendanceFilter);
  }, [attendanceData, attendanceFilter]);

  const openResultForm = (semester) => {
    const existingResult = results.find(
      (item) => Number(item.semester) === semester
    );

    setEditingResult(semester);
    setResultPercentage(
      existingResult ? existingResult.percentage : ""
    );
  };

  const cancelResultForm = () => {
    setEditingResult(null);
    setResultPercentage("");
  };

  const saveResult = async (semester) => {
    if (resultPercentage === "") {
      alert("Please enter percentage");
      return;
    }

    if (
      Number(resultPercentage) < 0 ||
      Number(resultPercentage) > 100
    ) {
      alert("Percentage must be between 0 and 100");
      return;
    }

    setSavingResult(true);

    try {
      const existingResult = results.find(
        (item) => Number(item.semester) === semester
      );

      const method = existingResult ? "PUT" : "POST";

      const body = existingResult
        ? {
            id: existingResult.id,
            student: student.id,
            semester: semester,
            percentage: resultPercentage,
          }
        : {
            student: student.id,
            semester: semester,
            percentage: resultPercentage,
          };

      const response = await fetch(
        "http://127.0.0.1:8000/api/results/",
        {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(JSON.stringify(data));
        return;
      }

      setResults((currentResults) => {
        const withoutOld = currentResults.filter(
          (item) => Number(item.semester) !== semester
        );

        return [...withoutOld, data].sort(
          (a, b) => Number(a.semester) - Number(b.semester)
        );
      });

      setEditingResult(null);
      setResultPercentage("");
      alert("Result saved successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to save result");
    } finally {
      setSavingResult(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const saveChanges = async () => {
    try {
      const payload = {
        enrollment_number: formData.enrollment_number,
        roll_number: formData.roll_number,
        full_name: formData.full_name,
        gender: formData.gender,
        current_year: formData.current_year,
        current_semester: formData.current_semester,
        email: canManageCredentials ? formData.email : student.email,
        phone_number: formData.phone_number,
        address: formData.address,
        department: formData.department,
      };

      if (canManageCredentials && formData.new_password && formData.new_password.trim()) {
        payload.password = formData.new_password.trim();
      }

      const response = await fetch(
        `http://127.0.0.1:8000/api/students/${enrollmentNumber}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStudent(data);
        setFormData({
          ...data,
          new_password: "",
        });
        setEditing(false);
        alert("Student updated successfully");
      } else {
        alert(JSON.stringify(data));
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  const deleteStudent = async () => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/students/",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            enrollment_number: enrollmentNumber,
          }),
        }
      );

      if (response.ok) {
        alert("Student deleted successfully");
        navigate("/manage-student");
      } else {
        alert("Failed to delete student");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  if (loading) {
    return <div className="student-page">Loading student details...</div>;
  }

  if (!student) {
    return (
      <div className="student-page">
        <h2>Student not found</h2>
        <button
          className="back-button"
          onClick={() => navigate("/manage-student")}
        >
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div className="student-page">
      <div className="student-header">
        <button
          className="back-button"
          onClick={() => navigate("/manage-student")}
        >
          ←
        </button>

        <h1>Student Profile & Records</h1>

        {!editing ? (
          <div className="student-actions">
            <button
              className="edit-button"
              onClick={() => setEditing(true)}
            >
              ✏️ Edit
            </button>

            <button
              className="delete-button"
              onClick={deleteStudent}
            >
              🗑️ Delete
            </button>
          </div>
        ) : (
          <div className="form-actions" style={{ margin: 0 }}>
            <button
              className="cancel-button"
              onClick={() => {
                setFormData({
                  ...student,
                  new_password: "",
                });
                setEditing(false);
              }}
            >
              Cancel
            </button>

            <button
              className="save-button"
              onClick={saveChanges}
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="student-form-card">
          <div className="form-grid">
            <div className="form-group">
              <label>Enrollment Number</label>
              <input
                name="enrollment_number"
                value={formData.enrollment_number || ""}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Roll Number</label>
              <input
                name="roll_number"
                value={formData.roll_number || ""}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                name="full_name"
                value={formData.full_name || ""}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender || ""}
                onChange={handleChange}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Current Year</label>
              <select
                name="current_year"
                value={formData.current_year || ""}
                onChange={handleChange}
              >
                <option value="First Year">First Year</option>
                <option value="Second Year">Second Year</option>
                <option value="Third Year">Third Year</option>
              </select>
            </div>

            <div className="form-group">
              <label>Current Semester</label>
              <select
                name="current_semester"
                value={formData.current_semester || ""}
                onChange={handleChange}
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
                <option value="4">Semester 4</option>
                <option value="5">Semester 5</option>
                <option value="6">Semester 6</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                Email Address
                {!canManageCredentials && (
                  <small style={{ color: "#94a3b8", marginLeft: "6px", textTransform: "none", fontWeight: "normal" }}>
                    (Locked for teachers)
                  </small>
                )}
              </label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                disabled={!canManageCredentials}
                style={{
                  background: canManageCredentials ? "rgba(248, 250, 252, 0.95)" : "#f1f5f9",
                  cursor: canManageCredentials ? "text" : "not-allowed",
                  color: canManageCredentials ? "inherit" : "#64748b"
                }}
              />
            </div>

            {canManageCredentials ? (
              <div className="form-group">
                <label>Change Password (Admin / HOD Only)</label>
                <input
                  type="password"
                  name="new_password"
                  value={formData.new_password || ""}
                  onChange={handleChange}
                  placeholder="Enter new password (leave blank to keep current)"
                />
              </div>
            ) : (
              <div className="form-group">
                <label>Password</label>
                <input
                  type="text"
                  value="•••••••• (Restricted to Admin / HOD)"
                  disabled
                  style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#64748b" }}
                />
              </div>
            )}

            <div className="form-group">
              <label>Phone Number</label>
              <input
                name="phone_number"
                value={formData.phone_number || ""}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Department</label>
              <select
                name="department"
                value={formData.department || ""}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.department_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address || ""}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="student-details-card">
            <h2>{student.full_name}</h2>

            <div className="details-grid">
              <div>
                <label>Enrollment Number</label>
                <p>{student.enrollment_number}</p>
              </div>

              <div>
                <label>Roll Number</label>
                <p>{student.roll_number}</p>
              </div>

              <div>
                <label>Gender</label>
                <p>{student.gender}</p>
              </div>

              <div>
                <label>Academic Status</label>
                <p>{student.current_year} • Semester {student.current_semester}</p>
              </div>

              <div>
                <label>Email Address</label>
                <p>{student.email}</p>
              </div>

              <div>
                <label>Phone Number</label>
                <p>{student.phone_number || "—"}</p>
              </div>

              <div>
                <label>Department</label>
                <p>{student.department_name || "—"}</p>
              </div>

              <div className="detail-full">
                <label>Address</label>
                <p>{student.address || "—"}</p>
              </div>
            </div>
          </div>

          {/* SUBJECT ATTENDANCE RECORDS (THEORY & PRACTICAL) */}
          <div className="student-details-card">
            <div className="details-attendance-header">
              <div>
                <h2>Current Semester Attendance (Semester {student.current_semester})</h2>
                <span style={{ fontSize: "0.82rem", color: "#64748b" }}>
                  Attendance for enrolled subjects in Semester {student.current_semester}
                </span>
              </div>

              <div className="attendance-type-filter">
                <button
                  type="button"
                  className={`type-filter-btn ${attendanceFilter === "ALL" ? "active" : ""}`}
                  onClick={() => setAttendanceFilter("ALL")}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`type-filter-btn ${attendanceFilter === "THEORY" ? "active" : ""}`}
                  onClick={() => setAttendanceFilter("THEORY")}
                >
                  📖 Theory
                </button>
                <button
                  type="button"
                  className={`type-filter-btn ${attendanceFilter === "PRACTICAL" ? "active" : ""}`}
                  onClick={() => setAttendanceFilter("PRACTICAL")}
                >
                  🧪 Practical
                </button>
              </div>
            </div>

            {attendanceLoading ? (
              <p style={{ textAlign: "center", color: "#64748b", padding: "20px 0" }}>Loading attendance records...</p>
            ) : filteredAttendance.length === 0 ? (
              <p style={{ textAlign: "center", color: "#64748b", padding: "25px 0" }}>
                No {attendanceFilter !== "ALL" ? attendanceFilter.toLowerCase() : ""} subjects or attendance sessions found for Semester {student.current_semester}.
              </p>
            ) : (
              <div className="details-attendance-grid">
                {filteredAttendance.map((item) => {
                  const pct = Number(item.percentage) || 0;
                  const color = pct >= 75 ? "#16a34a" : pct >= 50 ? "#d97706" : "#dc2626";
                  return (
                    <div className="details-attendance-card" key={`${item.subject_id}-${item.type}`}>
                      <div className="details-att-top">
                        <div>
                          <h3>{item.name}</h3>
                          <span style={{ fontSize: "0.74rem", color: "#64748b", fontWeight: 700 }}>
                            {item.code} •{" "}
                          </span>
                          <span className={`att-type-tag ${item.type === "THEORY" ? "tag-theory" : "tag-practical"}`}>
                            {item.type}
                          </span>
                        </div>
                        <strong style={{ color }}>{pct}%</strong>
                      </div>

                      <div className="att-mini-progress">
                        <div
                          className="att-mini-fill"
                          style={{ width: `${Math.min(pct, 100)}%`, background: color }}
                        />
                      </div>

                      <div className="details-att-bottom">
                        <span>{item.present} of {item.total} classes attended</span>
                        <span style={{ fontWeight: 600, color: pct >= 75 ? "#16a34a" : "#dc2626" }}>
                          {pct >= 75 ? "Eligible" : "Shortage (<75%)"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="student-details-card">
            <h2>Academic Performance & Semester Results</h2>

            {academicStats.count > 0 && (
              <div className="academic-summary-banner">
                <div className="academic-summary-item">
                  <span>Aggregate Percentage</span>
                  <strong>{academicStats.avgPercentage}%</strong>
                </div>

                <div className="academic-summary-item">
                  <span>Estimated CGPA</span>
                  <strong style={{ color: "#2563eb" }}>{academicStats.cgpa} / 10</strong>
                </div>

                <div className="academic-summary-item">
                  <span>Academic Standing</span>
                  <strong style={{ fontSize: "1.2rem", color: academicStats.grade === "Distinction" ? "#16a34a" : "#2563eb" }}>
                    {academicStats.grade}
                  </strong>
                  <span style={{ fontSize: "0.74rem" }}>Based on {academicStats.count} semesters recorded</span>
                </div>
              </div>
            )}

            <div className="results-grid">
              {[1, 2, 3, 4, 5, 6].map((semester) => {
                const result = results.find(
                  (item) => Number(item.semester) === semester
                );

                return (
                  <div className="result-item" key={semester}>
                    <span>Semester {semester}</span>

                    {editingResult === semester ? (
                      <div className="result-edit">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={resultPercentage}
                          onChange={(e) =>
                            setResultPercentage(e.target.value)
                          }
                          placeholder="%"
                        />

                        <button
                          className="result-save-button"
                          onClick={() => saveResult(semester)}
                          disabled={savingResult}
                        >
                          {savingResult ? "..." : "Save"}
                        </button>

                        <button
                          className="result-cancel-button"
                          onClick={cancelResultForm}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="result-value">
                        <strong>
                          {result ? `${result.percentage}%` : "—"}
                        </strong>

                        <button
                          className="result-action-button"
                          onClick={() => openResultForm(semester)}
                        >
                          {result ? "Edit" : "+ Add"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default StudentDetails;