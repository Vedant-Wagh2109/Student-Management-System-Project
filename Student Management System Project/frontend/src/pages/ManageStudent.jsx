import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/student.css";

function ManageStudent() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;
  const department = user.department;

  useEffect(() => {
    if (!role || role === "Student") {
      navigate("/student-attendance", { replace: true });
    }
  }, [role, navigate]);

  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(false);

  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkDept, setBulkDept] = useState(department ? String(department) : "");
  const [defaultPassword, setDefaultPassword] = useState("welcome123");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);

  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [promoteDept, setPromoteDept] = useState(department ? String(department) : "");
  const [fromSem, setFromSem] = useState(1);
  const [toSem, setToSem] = useState(2);
  const [promoteLoading, setPromoteLoading] = useState(false);

  const loadDepartments = useCallback(async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/departments/");
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setDepartments(data);
        if (!bulkDept && data.length > 0) {
          setBulkDept(String(data[0].id));
          setPromoteDept(String(data[0].id));
        }
      }
    } catch (error) {
      console.error(error);
    }
  }, [bulkDept]);

  const loadStudents = useCallback(async () => {
    setLoading(true);

    try {
      let url = "http://127.0.0.1:8000/api/students/?";

      if (year) {
        url += `year=${encodeURIComponent(year)}&`;
      }

      if ((role === "HOD" || role === "Teacher") && department) {
        url += `department=${department}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setStudents(data);
      } else {
        setStudents([]);
      }
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [department, role, year]);

  useEffect(() => {
    loadStudents();
    loadDepartments();
  }, [loadStudents, loadDepartments]);

  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) return students;
    const term = searchTerm.toLowerCase().trim();
    return students.filter(
      (s) =>
        (s.full_name && s.full_name.toLowerCase().includes(term)) ||
        (s.enrollment_number && s.enrollment_number.toLowerCase().includes(term)) ||
        (s.roll_number && String(s.roll_number).toLowerCase().includes(term))
    );
  }, [students, searchTerm]);

  const openStudent = (enrollmentNumber) => {
    navigate(`/student/${enrollmentNumber}`);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();

    if (!bulkFile) {
      alert("Please select a CSV file to upload.");
      return;
    }

    setBulkLoading(true);
    setBulkResult(null);

    const formData = new FormData();
    formData.append("file", bulkFile);
    formData.append("department", bulkDept || department);
    formData.append("default_password", defaultPassword);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/students/bulk-upload/", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setBulkResult(data);

      if (response.ok) {
        loadStudents();
      }
    } catch (error) {
      console.error(error);
      alert("Failed to upload CSV file.");
    } finally {
      setBulkLoading(false);
    }
  };

  const handlePromoteBatch = async (e) => {
    e.preventDefault();

    if (Number(fromSem) === Number(toSem)) {
      alert("Current semester and destination semester cannot be the same.");
      return;
    }

    if (!window.confirm(`Are you sure you want to promote all students currently in Semester ${fromSem} to Semester ${toSem}?`)) {
      return;
    }

    setPromoteLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/students/promote-semester/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          department_id: promoteDept || department,
          from_semester: fromSem,
          to_semester: toSem,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Students promoted successfully!");
        setShowPromoteModal(false);
        loadStudents();
      } else {
        alert(data.error || "Failed to promote students.");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setPromoteLoading(false);
    }
  };

  return (
    <div className="student-page">
      <div className="student-header">
        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ←
        </button>

        <h1>Manage Students</h1>

        <input
          type="text"
          className="student-search-input"
          placeholder="🔍 Search name, roll, or enrollment..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="add-button"
            style={{ background: "linear-gradient(135deg, #0d9488, #059669)" }}
            onClick={() => {
              setShowBulkModal(true);
              setBulkResult(null);
              setBulkFile(null);
            }}
          >
            📥 Bulk CSV Upload
          </button>

          {(role === "Admin" || role === "HOD") && (
            <button
              type="button"
              className="add-button"
              style={{ background: "linear-gradient(135deg, #7c3aed, #6366f1)" }}
              onClick={() => setShowPromoteModal(true)}
            >
              🚀 Promote Batch
            </button>
          )}

          <button
            className="add-button"
            onClick={() => navigate("/add-student")}
          >
            + Add Single Student
          </button>
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="">All Years</option>
          <option value="First Year">First Year</option>
          <option value="Second Year">Second Year</option>
          <option value="Third Year">Third Year</option>
        </select>
      </div>

      {showBulkModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
          padding: "20px"
        }}>
          <div style={{
            background: "white",
            borderRadius: "var(--radius-lg)",
            padding: "32px",
            maxWidth: "600px",
            width: "100%",
            boxShadow: "var(--shadow-lg)",
            maxHeight: "90vh",
            overflowY: "auto"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h2 style={{ margin: 0, color: "var(--secondary)", fontSize: "1.35rem" }}>
                📥 Bulk Student CSV Registration
              </h2>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                style={{ background: "none", border: "none", fontSize: "1.3rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBulkSubmit}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "20px" }}>
                {role === "Admin" && (
                  <div className="form-group">
                    <label>Department Target *</label>
                    <select
                      value={bulkDept}
                      onChange={(e) => setBulkDept(e.target.value)}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.department_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label>Default Password for New Students</label>
                  <input
                    type="text"
                    value={defaultPassword}
                    onChange={(e) => setDefaultPassword(e.target.value)}
                    placeholder="e.g. welcome123"
                  />
                  <small style={{ color: "var(--muted)", fontSize: "0.76rem" }}>
                    Used if password column is empty in the CSV file.
                  </small>
                </div>

                <div className="form-group">
                  <label>Choose CSV File (.csv) *</label>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setBulkFile(e.target.files[0] || null)}
                    required
                    style={{ padding: "8px", background: "white" }}
                  />
                  {bulkFile && (
                    <span style={{ fontSize: "0.82rem", color: "var(--success)", fontWeight: 600 }}>
                      ✓ Selected file: {bulkFile.name} ({(bulkFile.size / 1024).toFixed(1)} KB)
                    </span>
                  )}
                </div>
              </div>

              {bulkResult && (
                <div style={{
                  padding: "14px 16px",
                  borderRadius: "12px",
                  marginBottom: "18px",
                  background: bulkResult.created_count > 0 ? "var(--success-bg)" : "var(--danger-bg)",
                  color: bulkResult.created_count > 0 ? "var(--success)" : "var(--danger)",
                  border: "1px solid",
                  borderColor: bulkResult.created_count > 0 ? "#bbf7d0" : "#fecaca",
                  fontSize: "0.88rem"
                }}>
                  <strong>{bulkResult.message}</strong>
                  {bulkResult.errors && bulkResult.errors.length > 0 && (
                    <ul style={{ marginTop: "8px", paddingLeft: "20px", fontSize: "0.8rem" }}>
                      {bulkResult.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowBulkModal(false)}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="save-button"
                  disabled={bulkLoading || !bulkFile}
                >
                  {bulkLoading ? "Registering Students..." : "🚀 Upload & Register All"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPromoteModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
          padding: "20px"
        }}>
          <div style={{
            background: "white",
            borderRadius: "var(--radius-lg)",
            padding: "32px",
            maxWidth: "520px",
            width: "100%",
            boxShadow: "var(--shadow-lg)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h2 style={{ margin: 0, color: "var(--secondary)", fontSize: "1.35rem" }}>
                🚀 Batch Semester Promotion
              </h2>
              <button
                type="button"
                onClick={() => setShowPromoteModal(false)}
                style={{ background: "none", border: "none", fontSize: "1.3rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginBottom: "20px" }}>
              Promote an entire class from one semester to the next when term ends (e.g. Sem 1 $\rightarrow$ Sem 2, or Sem 2 First Year $\rightarrow$ Sem 3 Second Year).
            </p>

            <form onSubmit={handlePromoteBatch}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "24px" }}>
                {role === "Admin" && (
                  <div className="form-group">
                    <label>Department Target</label>
                    <select
                      value={promoteDept}
                      onChange={(e) => setPromoteDept(e.target.value)}
                    >
                      <option value="">All Departments</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.department_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                  <div className="form-group">
                    <label>Current Semester *</label>
                    <select
                      value={fromSem}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFromSem(val);
                        if (val < 6) setToSem(val + 1);
                      }}
                    >
                      <option value="1">Semester 1 (First Year)</option>
                      <option value="2">Semester 2 (First Year)</option>
                      <option value="3">Semester 3 (Second Year)</option>
                      <option value="4">Semester 4 (Second Year)</option>
                      <option value="5">Semester 5 (Third Year)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Promote To *</label>
                    <select
                      value={toSem}
                      onChange={(e) => setToSem(Number(e.target.value))}
                    >
                      <option value="2">Semester 2 (First Year)</option>
                      <option value="3">Semester 3 (Second Year)</option>
                      <option value="4">Semester 4 (Second Year)</option>
                      <option value="5">Semester 5 (Third Year)</option>
                      <option value="6">Semester 6 (Third Year)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowPromoteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="save-button"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #6366f1)" }}
                  disabled={promoteLoading}
                >
                  {promoteLoading ? "Promoting..." : "Promote All Eligible Students"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="student-list">
        <div className={`student-list-header ${role !== "Admin" ? "student-list-header-2col" : ""}`}>
          <span>Name</span>
          <span>Enrollment & Roll No</span>
          {role === "Admin" && <span>Department</span>}
        </div>

        {loading ? (
          <div className="student-list-loading">
            <p>Loading students...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <p>{searchTerm ? "No students matching your search." : "No students found in this department or year."}</p>
        ) : (
          filteredStudents.map((student) => (
            <div
              className={`student-row ${role !== "Admin" ? "student-row-2col" : ""}`}
              key={student.enrollment_number}
              onClick={() => openStudent(student.enrollment_number)}
            >
              <div>
                <strong>{student.full_name}</strong>
                <span style={{ display: "block", fontSize: "0.76rem", color: "var(--muted)" }}>
                  {student.current_year} • Semester {student.current_semester}
                </span>
              </div>
              <div>
                <strong>{student.enrollment_number}</strong>
                <span style={{ display: "block", fontSize: "0.76rem", color: "var(--muted)" }}>
                  Roll No: {student.roll_number}
                </span>
              </div>
              {role === "Admin" && (
                <span>{student.department_name || "Department"}</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ManageStudent;