import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/subject.css";


function ManageSubject() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;
  const departmentId = user.department;

  useEffect(() => {
    if (!role || role === "Student" || role === "Teacher") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [subjects, setSubjects] = useState([]);
  const [semester, setSemester] = useState("");
  const [form, setForm] = useState({
    name: "",
    code: "",
    semester: "",
    subject_type: "THEORY",
  });

  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSubjects = useCallback(async () => {
    try {
      let url = "http://127.0.0.1:8000/api/subjects/";

      const params = new URLSearchParams();

      if (departmentId) {
        params.append("department", departmentId);
      }

      if (semester) {
        params.append("semester", semester);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setSubjects(data);
      } else {
        setError("Unable to load subjects.");
      }
    } catch {
      setError("Unable to connect to the backend.");
    }
  }, [departmentId, semester]);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!departmentId) {
      setError("Department information not found.");
      return;
    }

    const subjectData = {
      name: form.name,
      code: form.code,
      semester: Number(form.semester),
      subject_type: form.subject_type,
      department: departmentId,
    };

    try {
      const url = "http://127.0.0.1:8000/api/subjects/";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId
            ? { ...subjectData, id: editingId }
            : subjectData
        ),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(
          editingId
            ? "Subject updated successfully."
            : "Subject added successfully."
        );

        setForm({
          name: "",
          code: "",
          semester: "",
          subject_type: "THEORY",
        });

        setEditingId(null);

        loadSubjects();
      } else {
        setError(data.error || "Unable to save subject.");
      }
    } catch {
      setError("Unable to connect to the backend.");
    }
  };

  const handleEdit = (subject) => {
    setEditingId(subject.id);

    setForm({
      name: subject.name,
      code: subject.code,
      semester: subject.semester,
      subject_type: subject.subject_type,
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) {
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/subjects/",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccess("Subject deleted successfully.");
        loadSubjects();
      } else {
        setError(data.error || "Unable to delete subject.");
      }
    } catch {
      setError("Unable to connect to the backend.");
    }
  };

  const handleCancel = () => {
    setEditingId(null);

    setForm({
      name: "",
      code: "",
      semester: "",
      subject_type: "THEORY",
    });

    setError("");
    setSuccess("");
  };

  return (
    <div className="subject-page">
      <div className="subject-header">
        <button
          className="subject-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back
        </button>

        <div style={{ flex: 1 }}>
          <h1>Manage Subjects</h1>
          <p>
            Department Curriculum & Subjects for{" "}
            <strong>
              {user?.department_name || user?.department_code || "Your Department"}
            </strong>
          </p>
        </div>
      </div>

      <div className="subject-form-card">
        <h2>
          {editingId ? "Edit Subject" : "Add New Subject"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Subject Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter subject name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Subject Code</label>

              <input
                type="text"
                name="code"
                placeholder="Enter subject code"
                value={form.code}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Semester</label>

              <select
                name="semester"
                value={form.semester}
                onChange={handleChange}
                required
              >
                <option value="">Select Semester</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
                <option value="4">Semester 4</option>
                <option value="5">Semester 5</option>
                <option value="6">Semester 6</option>
              </select>
            </div>

            <div className="form-group">
              <label>Subject Type</label>

              <select
                name="subject_type"
                value={form.subject_type}
                onChange={handleChange}
                required
              >
                <option value="THEORY">Theory</option>
                <option value="PRACTICAL">Practical</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="subject-error">{error}</div>
          )}

          {success && (
            <div className="subject-success">{success}</div>
          )}

          <div className="form-buttons">
            <button type="submit" className="save-subject-button">
              {editingId ? "Update Subject" : "Add Subject"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="subject-list-card">
        <div className="subject-list-header">
          <div>
            <h2>Subjects</h2>

            <p>
              {subjects.length} subject
              {subjects.length !== 1 ? "s" : ""}
            </p>
          </div>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option value="">All Semesters</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3</option>
            <option value="4">Semester 4</option>
            <option value="5">Semester 5</option>
            <option value="6">Semester 6</option>
          </select>
        </div>

        {subjects.length === 0 ? (
          <div className="no-subjects">
            <div>📚</div>
            <h3>No subjects found</h3>
            <p>Add a subject to get started.</p>
          </div>
        ) : (
          <div className="subject-table-wrapper">
            <table className="subject-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Code</th>
                  <th>Semester</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.id}>
                    <td>
                      <strong>{subject.name}</strong>
                    </td>

                    <td>{subject.code}</td>

                    <td>Semester {subject.semester}</td>

                    <td>
                      <span
                        className={`subject-type ${subject.subject_type.toLowerCase()}`}
                      >
                        {subject.subject_type === "BOTH"
                          ? "Theory + Practical"
                          : subject.subject_type === "THEORY"
                          ? "Theory"
                          : "Practical"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => handleEdit(subject)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(subject.id)}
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
    </div>
  );
}

export default ManageSubject;