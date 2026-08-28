import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/hod.css";

function ManageHolidays() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user.role;

  useEffect(() => {
    if (!role || role !== "Admin") {
      navigate("/dashboard", { replace: true });
    }
  }, [role, navigate]);

  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    start_date: "",
    end_date: "",
    holiday_type: "GOVERNMENT_HOLIDAY",
    description: "",
  });

  const loadHolidays = useCallback(async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/holidays/");
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setHolidays(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.start_date || !formData.end_date) {
      alert("Please fill all required fields (Title, Start Date, End Date).");
      return;
    }

    if (formData.start_date > formData.end_date) {
      alert("Start date cannot be after end date.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/holidays/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Holiday / Vacation break added successfully!");
        setFormData({
          title: "",
          start_date: "",
          end_date: "",
          holiday_type: "GOVERNMENT_HOLIDAY",
          description: "",
        });
        setShowForm(false);
        loadHolidays();
      } else {
        const err = await response.json();
        alert(JSON.stringify(err));
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this holiday/leave record?")) {
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/holidays/", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        alert("Holiday removed");
        loadHolidays();
      } else {
        alert("Failed to delete holiday");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="hod-page">
      <div className="hod-header">
        <button
          className="hod-back-button"
          onClick={() => navigate("/dashboard")}
        >
          ←
        </button>

        <h1>Official Leaves & Semester Breaks</h1>

        <button
          className="hod-add-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "+ Add Official Leave / Break"}
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "16px",
        marginBottom: "24px"
      }}>
        <div style={{
          padding: "16px 20px",
          background: "white",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--line)",
          boxShadow: "var(--shadow-sm)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "1.5rem" }}>🔒</span>
            <div>
              <strong style={{ display: "block", color: "var(--secondary)", fontSize: "0.95rem" }}>
                Auto-Lock on Sundays (Weekly Off)
              </strong>
              <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                Attendance generation & marking is permanently locked every Sunday.
              </span>
            </div>
          </div>
        </div>

        <div style={{
          padding: "16px 20px",
          background: "white",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--line)",
          boxShadow: "var(--shadow-sm)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "1.5rem" }}>🏖️</span>
            <div>
              <strong style={{ display: "block", color: "var(--secondary)", fontSize: "0.95rem" }}>
                Scheduled Official Leaves & Vacations
              </strong>
              <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                <strong>{holidays.length}</strong> official breaks & holidays active. Attendance is locked on these dates.
              </span>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="hod-form-card" style={{ marginBottom: "25px" }}>
          <h2>Add Official Holiday or Vacation Break</h2>

          <form onSubmit={handleCreate}>
            <div className="hod-form-grid">
              <div className="hod-form-group">
                <label>Holiday / Vacation Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Diwali Break, Independence Day, Winter Vacation"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="hod-form-group">
                <label>Category Type</label>
                <select
                  name="holiday_type"
                  value={formData.holiday_type}
                  onChange={handleChange}
                >
                  <option value="GOVERNMENT_HOLIDAY">Government / Public Holiday</option>
                  <option value="SEMESTER_BREAK">Semester-End Break / Vacation</option>
                  <option value="FESTIVAL">Festival / State Holiday</option>
                  <option value="COLLEGE_EVENT">Non-Instructional College Event</option>
                </select>
              </div>

              <div className="hod-form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="hod-form-group">
                <label>End Date *</label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="hod-form-group hod-full-width">
                <label>Remarks / Description (Optional)</label>
                <input
                  type="text"
                  name="description"
                  placeholder="e.g. Official Government circular ref #2026/ED"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="hod-form-actions">
              <button
                type="button"
                className="hod-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="hod-save-button"
              >
                Save Official Leave
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="hod-list">
        <div className="hod-list-header" style={{ gridTemplateColumns: "1.8fr 1.2fr 1.4fr 0.8fr" }}>
          <div>Holiday / Break Title</div>
          <div>Category</div>
          <div>Date Range</div>
          <div>Actions</div>
        </div>

        {loading ? (
          <div className="hod-empty">Loading holiday schedule...</div>
        ) : holidays.length === 0 ? (
          <div className="hod-empty">
            <h3>No Official Holidays Configured</h3>
            <p>Click "+ Add Official Leave / Break" above to register government holidays or semester vacations.</p>
          </div>
        ) : (
          holidays.map((h) => (
            <div key={h.id} className="hod-row" style={{ gridTemplateColumns: "1.8fr 1.2fr 1.4fr 0.8fr" }}>
              <div>
                <strong>{h.title}</strong>
                {h.description && (
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                    {h.description}
                  </div>
                )}
              </div>

              <div>
                <span style={{
                  display: "inline-block",
                  padding: "3px 10px",
                  borderRadius: "999px",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  background: h.holiday_type === "SEMESTER_BREAK" ? "#e0f2fe" : "#fef3c7",
                  color: h.holiday_type === "SEMESTER_BREAK" ? "#0369a1" : "#b45309"
                }}>
                  {h.holiday_type === "GOVERNMENT_HOLIDAY"
                    ? "Govt Holiday"
                    : h.holiday_type === "SEMESTER_BREAK"
                    ? "Semester Vacation"
                    : h.holiday_type === "FESTIVAL"
                    ? "Festival"
                    : "College Event"}
                </span>
              </div>

              <div style={{ fontSize: "0.88rem" }}>
                <strong>{h.start_date}</strong> {h.start_date !== h.end_date && `to ${h.end_date}`}
              </div>

              <div>
                <button
                  className="hod-delete-button"
                  onClick={() => handleDelete(h.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ManageHolidays;
