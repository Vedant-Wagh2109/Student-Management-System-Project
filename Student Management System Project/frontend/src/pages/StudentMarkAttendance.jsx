import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/studentMarkAttendance.css";

function StudentMarkAttendance() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!user?.role || user.role !== "Student") {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const markAttendance = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!code || code.length !== 6) {
      setError("Enter a valid 6-digit attendance code.");
      return;
    }

    if (!user?.id && !user?.email && !user?.enrollment_number) {
      setError("Student session not found. Please login again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/join-attendance/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            student_id: user?.id,
            email: user?.email,
            enrollment_number: user?.enrollment_number,
            code: code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to mark attendance.");
        return;
      }

      if (data.student_id && user && user.id !== data.student_id) {
        const updatedUser = { ...user, id: data.student_id };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      setMessage(
        `✓ Attendance marked successfully for ${data.subject || "subject"}!`
      );

      setCode("");

    } catch {
      setError("Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-mark-attendance-page">
      <div className="mark-attendance-wrapper">
        <button
          type="button"
          className="mark-back-btn"
          onClick={() => navigate("/student-attendance")}
        >
          ← Back to Attendance Dashboard
        </button>

        <div className="mark-attendance-card">
          <div className="attendance-icon">✓</div>

          <h1>Mark Attendance</h1>

          <p>
            Enter the 6-digit attendance code provided by your teacher in class.
          </p>

          <form onSubmit={markAttendance}>
            <label htmlFor="attendance-code">
              6-Digit Attendance Code
            </label>

            <input
              id="attendance-code"
              type="text"
              value={code}
              maxLength={6}
              inputMode="numeric"
              placeholder="000000"
              autoFocus
              onChange={(e) =>
                setCode(
                  e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                )
              }
            />

            <button
              type="submit"
              disabled={loading || code.length !== 6}
            >
              {loading ? "Marking Attendance..." : "Submit Attendance"}
            </button>
          </form>

          {message && (
            <div className="attendance-success">
              {message}
            </div>
          )}

          {error && (
            <div className="attendance-error">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentMarkAttendance;