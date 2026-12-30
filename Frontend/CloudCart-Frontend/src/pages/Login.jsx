
import { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });

    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:9090/api/auth/login",
        {
          email,
          password
        }
      );

      const userData = response.data;

      if (!userData.token || !userData.userId || !userData.role) {
        setError("Invalid login response from server.");
        return;
      }

      const userRole = userData.role.replace("ROLE_", "");

      localStorage.setItem("token", userData.token);
      localStorage.setItem("userId", userData.userId);
      localStorage.setItem("userName", userData.fullName || "");
      localStorage.setItem("userEmail", userData.email || email);
      localStorage.setItem("role", userRole);

      // Refresh cart after successful login
      if (userRole !== "ADMIN" && onLoginSuccess) {
        await onLoginSuccess();
      }

      const requestedPath = location.state?.from?.pathname;

      if (userRole === "ADMIN") {
        if (requestedPath?.startsWith("/admin")) {
          navigate(requestedPath, { replace: true });
        } else {
          navigate("/admin/dashboard", { replace: true });
        }
      } else {
        if (requestedPath && !requestedPath.startsWith("/admin")) {
          navigate(requestedPath, { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      }

    } catch (err) {
      console.error(
        "Login Error:",
        err.response?.data || err.message
      );

      const status = err.response?.status;

      if (status === 401) {
        setError("Invalid email or password.");
      } else if (status === 403) {
        setError(
          err.response?.data?.message ||
          "Access denied. Your account may be inactive."
        );
      } else if (status >= 500) {
        setError("Server error. Please try again later.");
      } else {
        setError(
          err.response?.data?.message ||
          "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <h1>Welcome Back!</h1>

      <p>Login to your CloudCart account.</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          required
          disabled={loading}
        />

        <input
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
          disabled={loading}
        />

        {error && (
          <p className="login-error">{error}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;
