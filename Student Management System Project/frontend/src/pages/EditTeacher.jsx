import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/manageTeacher.css";


function EditTeacher() {
  const navigate = useNavigate();
  const { id } = useParams();

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (!role || role === "Student" || role === "Teacher") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    id: id,
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    department: "",
  });

  const loadTeacher = useCallback(async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/teachers/"
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        const teacher = data.find(
          (item) => String(item.id) === String(id)
        );

        if (teacher) {
          setFormData({
            id: teacher.id,
            full_name: teacher.full_name || "",
            email: teacher.email || "",
            phone_number: teacher.phone_number || "",
            password: teacher.password || "",
            department: teacher.department || "",
          });
        } else {
          alert("Teacher not found");
          navigate("/manage-teacher");
        }
      }
    } catch (error) {
      console.error(error);
      alert("Failed to load teacher");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  const loadDepartments = useCallback(async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/departments/"
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setDepartments(data);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    loadTeacher();
    loadDepartments();
  }, [loadTeacher, loadDepartments]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const saveChanges = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/teachers/",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: formData.id,
            full_name: formData.full_name,
            email: formData.email,
            phone_number: formData.phone_number,
            password: formData.password,
            department:
              role === "HOD"
                ? user.department
                : formData.department,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Teacher updated successfully");
        navigate("/manage-teacher");
      } else {
        alert(JSON.stringify(data));
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  if (loading) {
    return (
      <div className="add-teacher-page">
        <div className="teacher-loading">
          Loading teacher...
        </div>
      </div>
    );
  }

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
          <h1>Edit Teacher</h1>
          <p>Update teacher information</p>
        </div>
      </div>

      <div className="teacher-form-card">
        <form onSubmit={saveChanges}>
          <div className="teacher-form-grid">
            <div className="teacher-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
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
                required
              />
            </div>

            <div className="teacher-form-group">
              <label>Password</label>
              <input
                type="text"
                name="password"
                value={formData.password}
                onChange={handleChange}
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
                    )?.department_name ||
                    user.department_name ||
                    user.department_code ||
                    ""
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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTeacher;