import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (savedUser?.role === "Student") {
      navigate("/student-attendance", { replace: true });
      return;
    }

    if (savedUser?.role) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem(
          "user",
          JSON.stringify(data)
        );

        if (data.role === "Student") {
          navigate("/student-attendance", { replace: true });
        } else {
          navigate("/dashboard", { replace: true });
        }
      } else {
        setError(
          data.error || "Invalid email or password"
        );
      }
    } catch {
      setError(
        "Unable to connect to the backend. Please make sure the server is running."
      );
    }
  };



  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Student Management System</h1>

        <p>Sign in to start your session</p>

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Email / Enrollment Number / Username"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          <button type="submit">
            Sign In
          </button>
        </form>

        {error && (
          <p className="login-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}


export default Login;