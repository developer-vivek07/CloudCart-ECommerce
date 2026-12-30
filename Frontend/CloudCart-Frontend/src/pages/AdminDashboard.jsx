
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await axios.get(
        "http://localhost:9090/api/admin/dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setStats(response.data);
    } catch (err) {
      console.error(
        "Dashboard Error:",
        err.response?.data || err.message
      );

      const status = err.response?.status;

      if (status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("role");

        navigate("/login", { replace: true });
        return;
      }

      if (status === 403) {
        setError("Access denied. Admin role required.");
      } else {
        setError("Unable to load dashboard. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="dashboard-message">
        Loading Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-message">
        <p>{error}</p>

        <button
          type="button"
          onClick={fetchDashboard}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="dashboard-message">
        Dashboard data unavailable.
      </div>
    );
  }

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers ?? 0,
      icon: "👥"
    },
    {
      title: "Total Products",
      value: stats.totalProducts ?? 0,
      icon: "📦"
    },
    {
      title: "Total Categories",
      value: stats.totalCategories ?? 0,
      icon: "🗂️"
    },
    {
      title: "Total Orders",
      value: stats.totalOrders ?? 0,
      icon: "🛒"
    }
  ];

  const orderStatuses = [
    {
      title: "Pending",
      value: Number(stats.pendingOrders || 0),
      color: "#e9a23b"
    },
    {
      title: "Confirmed",
      value: Number(stats.confirmedOrders || 0),
      color: "#3985d6"
    },
    {
      title: "Shipped",
      value: Number(stats.shippedOrders || 0),
      color: "#8159c7"
    },
    {
      title: "Delivered",
      value: Number(stats.deliveredOrders || 0),
      color: "#269b68"
    },
    {
      title: "Cancelled",
      value: Number(stats.cancelledOrders || 0),
      color: "#d9534f"
    }
  ];

  const totalOrders = Number(stats.totalOrders || 0);

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome to your CloudCart administration panel.</p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-btn"
          onClick={fetchDashboard}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="admin-stats">
        {cards.map((card) => (
          <div className="admin-stat-card" key={card.title}>
            <div className="stat-card-top">
              <span>{card.title}</span>
              <span className="stat-icon">{card.icon}</span>
            </div>

            <h2>{Number(card.value).toLocaleString("en-IN")}</h2>
          </div>
        ))}

        <div className="admin-stat-card revenue-card">
          <div className="stat-card-top">
            <span>Total Revenue</span>
            <span className="stat-icon">₹</span>
          </div>

          <h2>
            ₹
            {Number(stats.totalRevenue || 0).toLocaleString("en-IN", {
              maximumFractionDigits: 2
            })}
          </h2>
        </div>
      </div>

      <section className="dashboard-analytics">
        <div className="analytics-heading">
          <h2>Order Analytics</h2>
          <span>{totalOrders} Total Orders</span>
        </div>

        <div className="order-status-list">
          {orderStatuses.map((status) => {
            const percentage =
              totalOrders > 0
                ? (status.value / totalOrders) * 100
                : 0;

            return (
              <div
                className="order-status-item"
                key={status.title}
              >
                <div className="order-status-info">
                  <span>{status.title}</span>
                  <strong>{status.value}</strong>
                </div>

                <div className="status-progress-track">
                  <div
                    className="status-progress-fill"
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: status.color
                    }}
                  />
                </div>

                <small>{percentage.toFixed(1)}%</small>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
