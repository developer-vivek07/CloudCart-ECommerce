
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminUsers.css";

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:9090/api/admin/users",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid users response.");
      }

      setUsers(response.data);
    } catch (err) {
      console.error("Fetch Users Error:", err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
        return;
      }

      if (err.response?.status === 403) {
        setError("Access denied. Admin role required.");
      } else {
        setError(
          err.message === "Invalid users response."
            ? err.message
            : "Unable to load users. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.active === true
  ).length;

  const inactiveUsers = totalUsers - activeUsers;

  const adminUsers = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        String(user.fullName || "").toLowerCase().includes(searchText) ||
        String(user.email || "").toLowerCase().includes(searchText) ||
        String(user.id ?? "").includes(searchText);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.active === true) ||
        (statusFilter === "INACTIVE" && user.active !== true);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  if (loading) {
    return (
      <div className="admin-users-message">
        Loading Users...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-users-message">
        <p>{error}</p>
        <button onClick={fetchUsers}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      <div className="admin-users-header">
        <div>
          <h1>User Management</h1>
          <p>View and monitor CloudCart registered users.</p>
        </div>

        <button
          className="users-refresh-btn"
          onClick={fetchUsers}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="users-summary">
        <div className="users-summary-card">
          <span>Total Users</span>
          <h2>{totalUsers}</h2>
        </div>

        <div className="users-summary-card">
          <span>Active Accounts</span>
          <h2>{activeUsers}</h2>
        </div>

        <div className="users-summary-card">
          <span>Inactive Accounts</span>
          <h2>{inactiveUsers}</h2>
        </div>

        <div className="users-summary-card">
          <span>Admin Accounts</span>
          <h2>{adminUsers}</h2>
        </div>
      </div>

      <div className="users-list-section">
        <div className="users-toolbar">
          <h2>All Users</h2>

          <div className="users-filters">
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="CUSTOMER">Customer</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="users-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Account Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="users-empty">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>

                    <td className="users-name">
                      {user.fullName || "N/A"}
                    </td>

                    <td>{user.email || "N/A"}</td>

                    <td>
                      <span
                        className={`user-role ${
                          user.role === "ADMIN" ? "admin" : "customer"
                        }`}
                      >
                        {user.role || "N/A"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`user-status ${
                          user.active === true ? "active" : "inactive"
                        }`}
                      >
                        {user.active === true ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="users-result-count">
          Showing {filteredUsers.length} of {totalUsers} users
        </p>
      </div>
    </div>
  );
}

export default AdminUsers;
