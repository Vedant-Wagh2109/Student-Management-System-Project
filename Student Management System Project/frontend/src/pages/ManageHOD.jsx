import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/hod.css";


function ManageHOD() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (role !== "Admin") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [hods, setHods] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHOD, setEditingHOD] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    department: "",
  });

  const loadHODs = useCallback(async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/hods/"
      );

      const data = await response.json();

      if (response.ok && Array.isArray(data)) {
        setHods(data);
      }
    } catch {
      console.error("Failed to load HODs");
    } finally {
      setLoading(false);
    }
  }, []);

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
    loadHODs();
    loadDepartments();
  }, [loadHODs, loadDepartments]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingHOD(null);

    setFormData({
      full_name: "",
      email: "",
      phone_number: "",
      password: "",
      department: "",
    });

    setShowForm(true);
  };

  const openEditForm = (hod) => {
    setEditingHOD(hod);

    setFormData({
      full_name: hod.full_name || "",
      email: hod.email || "",
      phone_number: hod.phone_number || "",
      password: hod.password || "",
      department: hod.department || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingHOD(null);
  };

  const saveHOD = async () => {
    if (
      !formData.full_name ||
      !formData.email ||
      !formData.phone_number ||
      !formData.password ||
      !formData.department
    ) {
      alert("Please fill all fields");
      return;
    }

    try {
      const method = editingHOD ? "PUT" : "POST";

      const body = editingHOD
        ? {
            id: editingHOD.id,
            ...formData,
          }
        : formData;

      const response = await fetch(
        "http://127.0.0.1:8000/api/hods/",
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

      alert(
        editingHOD
          ? "HOD updated successfully"
          : "HOD added successfully"
      );

      closeForm();
      loadHODs();
    } catch {
      alert("Something went wrong");
    }
  };

  const deleteHOD = async (id) => {
    if (!window.confirm("Are you sure you want to delete this HOD?")) {
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/hods/",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        }
      );

      if (response.ok) {
        alert("HOD deleted successfully");
        loadHODs();
      } else {
        const data = await response.json();
        alert(JSON.stringify(data));
      }
    } catch {
      alert("Something went wrong");
    }
  };

  const getAvailableDepartments = () => {
    return departments.filter((department) => {
      const assigned = hods.some(
        (hod) => Number(hod.department) === Number(department.id)
      );

      if (
        editingHOD &&
        Number(editingHOD.department) === Number(department.id)
      ) {
        return true;
      }

      return !assigned;
    });
  };

  if (loading) {
    return <div className="hod-page">Loading...</div>;
  }

  return (
    <div className="hod-page">
      <div className="hod-header">
        <button
          className="hod-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ←
        </button>

        <h1>Manage HOD</h1>

        {!showForm && (
          <button
            className="hod-add-button"
            onClick={openAddForm}
          >
            + Add HOD
          </button>
        )}
      </div>

      {showForm ? (
        <div className="hod-form-card">
          <h2>
            {editingHOD ? "Edit HOD" : "Add HOD"}
          </h2>

          <div className="hod-form-grid">
            <div className="hod-form-group">
              <label>Full Name</label>

              <input
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
              />
            </div>

            <div className="hod-form-group">
              <label>Email</label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
              />
            </div>

            <div className="hod-form-group">
              <label>Phone Number</label>

              <input
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="hod-form-group">
              <label>Password</label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
              />
            </div>

            <div className="hod-form-group hod-full-width">
              <label>Department</label>

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="">
                  Select Department
                </option>

                {getAvailableDepartments().map(
                  (department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.department_name}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="hod-form-actions">
            <button
              className="hod-cancel-button"
              onClick={closeForm}
            >
              Cancel
            </button>

            <button
              className="hod-save-button"
              onClick={saveHOD}
            >
              {editingHOD ? "Save Changes" : "Add HOD"}
            </button>
          </div>
        </div>
      ) : (
        <div className="hod-list">
          <div className="hod-list-header">
            <span>Name</span>
            <span>Email</span>
            <span>Department</span>
            <span>Actions</span>
          </div>

          {hods.length === 0 ? (
            <div className="hod-empty">
              No HODs added yet.
            </div>
          ) : (
            hods.map((hod) => (
              <div className="hod-row" key={hod.id}>
                <span>{hod.full_name}</span>

                <span>{hod.email}</span>

                <span>
                  {hod.department_name || "—"}
                </span>

                <div className="hod-actions">
                  <button
                    className="hod-edit-button"
                    onClick={() => openEditForm(hod)}
                  >
                    Edit
                  </button>

                  <button
                    className="hod-delete-button"
                    onClick={() => deleteHOD(hod.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ManageHOD;