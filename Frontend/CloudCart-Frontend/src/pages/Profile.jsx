
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    role: ""
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleAuthError = (err) => {
    if (
      err.response?.status === 401 ||
      err.response?.status === 403
    ) {
      localStorage.clear();
      navigate("/login", { replace: true });
      return true;
    }

    return false;
  };

  const fetchProfile = async () => {
    setLoading(true);
    setError("");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const response = await axios.get(
        "http://localhost:9090/api/users/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProfile({
        fullName: response.data.fullName || "",
        email: response.data.email || "",
        role: (response.data.role || "").replace(/^ROLE_/, "")
      });
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message || "Unable to load profile."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile((prev) => ({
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

    const fullName = profile.fullName.trim();

    if (!fullName) {
      setError("Full name cannot be empty.");
      return;
    }

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    setUpdating(true);

    try {
      const response = await axios.put(
        "http://localhost:9090/api/users/profile",
        { fullName },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedName = response.data.fullName || fullName;

      setProfile((prev) => ({
        ...prev,
        fullName: updatedName
      }));

      localStorage.setItem("userName", updatedName);

      setMessage(
        response.data.message || "Profile updated successfully."
      );
    } catch (err) {
      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message || "Profile update failed."
        );
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <h2>Loading profile...</h2>;
  }

  return (
    <div className="profile-container">
      <h2>My Profile</h2>

      {message && <p className="profile-success">{message}</p>}
      {error && <p className="profile-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input
          type="text"
          name="fullName"
          value={profile.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
        />

        <label>Email</label>
        <input
          type="email"
          value={profile.email}
          readOnly
        />

        <label>Role</label>
        <input
          type="text"
          value={profile.role}
          readOnly
        />

        <button type="submit" disabled={updating}>
          {updating ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
