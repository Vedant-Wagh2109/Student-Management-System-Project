import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/manageTeacher.css";

function AddTeacher() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (!role || role === "Student" || role === "Teacher") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    department: user.department || "",
  });

  const loadDepartments = useCallback(async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/departments/"
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setDepartments(data);
      }
    } catch {
      console.error("Failed to load departments");
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/teachers/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Teacher added successfully");
        navigate("/manage-teacher");
      } else {
        alert(typeof data === "object" ? Object.values(data).flat().join(" ") : JSON.stringify(data));
      }
    } catch {
      alert("Something went wrong");
    }
  };


  return (
    <div className="add-teacher-page">
      <div className="add-teacher-header">
        <button
          className="teacher-back-button"
          onClick={() => navigate("/manage-teacher")}
        >
          ← Back
        </button>

        <div>
          <h1>Add Teacher</h1>
          <p>Create a new teacher account</p>
        </div>
      </div>

      <div className="teacher-form-card">
        <form onSubmit={handleSubmit}>
          <div className="teacher-form-grid">
            <div className="teacher-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Department</label>

              {role === "HOD" ? (
                <input
                  type="text"
                  value={
                    departments.find(
                      (department) =>
                        String(department.id) ===
                        String(user.department)
                    )?.department_name || user.department_name || user.department_code || ""
                  }
                  disabled
                />
              ) : (
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>

                  {departments.map((department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.department_name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="teacher-form-actions">
            <button
              type="button"
              className="teacher-cancel-button"
              onClick={() => navigate("/manage-teacher")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="teacher-save-button"
            >
              Add Teacher
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTeacher;