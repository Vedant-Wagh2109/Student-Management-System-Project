import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/student.css";

function AddStudent() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;
  const userDepartment = user.department;

  useEffect(() => {
    if (!role || role === "Student") {
      navigate("/student-attendance", { replace: true });
    }
  }, [role, navigate]);

  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    enrollment_number: "",
    roll_number: "",
    full_name: "",
    gender: "Male",
    current_year: "First Year",
    current_semester: 1,
    email: "",
    password: "",
    phone_number: "",
    address: "",
    department: role === "Admin" ? "" : userDepartment,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

    setMessage("");
    setError("");

    const deptValue = formData.department;
    const deptNum = Number(deptValue);

    if (!deptNum || isNaN(deptNum)) {
      setError("Department is required. Please select a valid department.");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/students/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            current_semester: Number(formData.current_semester),
            department: deptNum,
            phone_number: formData.phone_number || "",
            address: formData.address || "",
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Student added successfully!");

        setTimeout(() => {
          navigate("/manage-student");
        }, 800);
      } else {
        if (typeof data === "object" && !Array.isArray(data)) {
          const fieldErrors = Object.entries(data)
            .map(([field, msgs]) => {
              const label = field
                .replace(/_/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase());
              const msg = Array.isArray(msgs) ? msgs.join(", ") : msgs;
              return `${label}: ${msg}`;
            })
            .join(" | ");
          setError(fieldErrors || "Unable to add student.");
        } else {
          setError(data?.error || data?.detail || "Unable to add student.");
        }
      }
    } catch {
      setError("Unable to connect to the backend.");
    }
  };



  return (
    <div className="student-page">

      <div className="student-header">
        <button
          className="back-button"
          onClick={() => navigate("/manage-student")}
        >
          ←
        </button>

        <h1>Add Student</h1>
      </div>

      <div className="student-form-card">

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label>Enrollment Number</label>
              <input
                type="text"
                name="enrollment_number"
                value={formData.enrollment_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Roll Number</label>
              <input
                type="text"
                name="roll_number"
                value={formData.roll_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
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
                value={formData.current_year}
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
                value={formData.current_semester}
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
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Set student password"
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            {role === "Admin" && (
              <div className="form-group">
                <label>Department</label>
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
              </div>
            )}

          </div>

          {message && (
            <p className="success-message">
              {message}
            </p>
          )}

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <div className="form-actions">

            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/manage-student")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-button"
            >
              Add Student
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default AddStudent;