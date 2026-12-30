
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ChangePassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));

    setMessage("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setError("All fields are required.");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const response = await axios.put(
        "http://localhost:9090/api/users/change-password",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message || "Password changed successfully."
      );

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        ["token", "userId", "userName", "userEmail", "role"].forEach(
          (key) => localStorage.removeItem(key)
        );

        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <h2>Change Password</h2>

      {message && (
        <p className="profile-success">{message}</p>
      )}

      {error && (
        <p className="profile-error">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <label>Current Password</label>

        <input
          type="password"
          name="currentPassword"
          value={formData.currentPassword}
          onChange={handleChange}
          placeholder="Enter current password"
          autoComplete="current-password"
          required
          disabled={loading}
        />

        <label>New Password</label>

        <input
          type="password"
          name="newPassword"
          value={formData.newPassword}
          onChange={handleChange}
          placeholder="Enter new password"
          minLength={8}
          autoComplete="new-password"
          required
          disabled={loading}
        />

        <label>Confirm New Password</label>

        <input
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm new password"
          minLength={8}
          autoComplete="new-password"
          required
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Change Password"}
        </button>
      </form>
    </div>
  );
}

export default ChangePassword;
