
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminOrders.css";

const API = "http://localhost:9090/api";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const handleAuthError = useCallback((err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("role");

      navigate("/login", { replace: true });
      return true;
    }

    return false;
  }, [navigate]);

  const fetchOrders = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders(
        Array.isArray(response.data) ? response.data : []
      );

    } catch (err) {
      console.error("Order Error:", err);

      if (handleAuthError(err)) return;

      setError(
        err.response?.status === 403
          ? "You are not authorized to view orders."
          : "Unable to load orders."
      );

    } finally {
      setLoading(false);
    }
  }, [handleAuthError, navigate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, status) => {
    if (updatingOrder !== null) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setUpdatingOrder(orderId);
      setMessage("");
      setError("");

      await axios.put(
        `${API}/orders/${orderId}/status`,
        null,
        {
          params: { status },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Order status updated successfully!");

      await fetchOrders();

    } catch (err) {
      console.error("Status Error:", err);

      if (handleAuthError(err)) return;

      setError(
        err.response?.data?.message ||
        (err.response?.status === 403
          ? "You are not authorized to update order status."
          : "Unable to update order status.")
      );

      setMessage("");

    } finally {
      setUpdatingOrder(null);
    }
  };

  const cancelOrder = async (orderId) => {
    if (updatingOrder !== null) return;

    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      setUpdatingOrder(orderId);
      setMessage("");
      setError("");

      await axios.delete(
        `${API}/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Order cancelled successfully!");

      await fetchOrders();

    } catch (err) {
      console.error("Cancel Error:", err);

      if (handleAuthError(err)) return;

      setError(
        err.response?.data?.message ||
        (err.response?.status === 403
          ? "You are not authorized to cancel this order."
          : "Unable to cancel order.")
      );

      setMessage("");

    } finally {
      setUpdatingOrder(null);
    }
  };

  const filteredOrders = orders.filter(order => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      String(order.orderId || "")
        .toLowerCase()
        .includes(searchText) ||
      (order.customerName || "")
        .toLowerCase()
        .includes(searchText) ||
      (order.email || "")
        .toLowerCase()
        .includes(searchText);

    const matchesStatus =
      filterStatus === "ALL" ||
      order.orderStatus === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = orders.filter(
    order => order.orderStatus === "PENDING"
  ).length;

  const confirmedCount = orders.filter(
    order => order.orderStatus === "CONFIRMED"
  ).length;

  const deliveredCount = orders.filter(
    order => order.orderStatus === "DELIVERED"
  ).length;

  if (loading) {
    return (
      <div className="admin-orders-page">
        <h2>Loading orders...</h2>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">

      <div className="admin-orders-header">
        <div>
          <h1>Manage Orders</h1>
          <p>
            View and manage all CloudCart customer orders.
          </p>
        </div>

        <button
          type="button"
          className="orders-refresh-btn"
          onClick={fetchOrders}
          disabled={loading || updatingOrder !== null}
        >
          ↻ Refresh
        </button>
      </div>

      {message && (
        <div className="orders-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="orders-error" role="alert">
          {error}
        </div>
      )}

      <div className="orders-summary">
        <div className="orders-summary-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="orders-summary-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="orders-summary-card">
          <span>Confirmed</span>
          <strong>{confirmedCount}</strong>
        </div>

        <div className="orders-summary-card">
          <span>Delivered</span>
          <strong>{deliveredCount}</strong>
        </div>
      </div>

      <div className="orders-toolbar">
        <input
          type="text"
          placeholder="Search by order ID, customer or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="ALL">All Orders</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="admin-orders-table-wrapper">
        <table className="admin-orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total Amount</th>
              <th>Order Date</th>
              <th>Status</th>
              <th>Update Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="7" className="orders-empty">
                  No matching orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map(order => (
                <tr key={order.orderId}>
                  <td>
                    <strong>#{order.orderId}</strong>
                  </td>

                  <td>
                    <strong>{order.customerName || "Customer"}</strong>
                    <small>{order.email || "—"}</small>
                  </td>

                  <td>
                    ₹{Number(
                      order.totalAmount || 0
                    ).toLocaleString("en-IN")}
                  </td>

                  <td>
                    {order.orderDate &&
                    !Number.isNaN(new Date(order.orderDate).getTime())
                      ? new Date(order.orderDate).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  <td>
                    <span
                      className={`admin-order-status ${
                        (order.orderStatus || "").toLowerCase()
                      }`}
                    >
                      {order.orderStatus || "UNKNOWN"}
                    </span>
                  </td>

                  <td>
                    <div className="order-action-buttons">

                      {order.orderStatus === "PENDING" && (
                        <button
                          type="button"
                          className="confirm-btn"
                          disabled={updatingOrder !== null}
                          onClick={() =>
                            updateStatus(order.orderId, "CONFIRMED")
                          }
                        >
                          {updatingOrder === order.orderId
                            ? "Updating..."
                            : "Confirm"}
                        </button>
                      )}

                      {order.orderStatus === "CONFIRMED" && (
                        <button
                          type="button"
                          className="ship-btn"
                          disabled={updatingOrder !== null}
                          onClick={() =>
                            updateStatus(order.orderId, "SHIPPED")
                          }
                        >
                          {updatingOrder === order.orderId
                            ? "Updating..."
                            : "Ship"}
                        </button>
                      )}

                      {order.orderStatus === "SHIPPED" && (
                        <button
                          type="button"
                          className="deliver-btn"
                          disabled={updatingOrder !== null}
                          onClick={() =>
                            updateStatus(order.orderId, "DELIVERED")
                          }
                        >
                          {updatingOrder === order.orderId
                            ? "Updating..."
                            : "Deliver"}
                        </button>
                      )}

                      {["DELIVERED", "CANCELLED"].includes(
                        order.orderStatus
                      ) && (
                        <span className="orders-no-action">
                          Completed
                        </span>
                      )}

                    </div>
                  </td>

                  <td>
                    <div className="order-action-buttons">

                      {order.orderStatus === "PENDING" && (
                        <button
                          type="button"
                          className="admin-cancel-btn"
                          disabled={updatingOrder !== null}
                          onClick={() => cancelOrder(order.orderId)}
                        >
                          Cancel
                        </button>
                      )}

                      <button
                        type="button"
                        className="admin-view-btn"
                        disabled={updatingOrder !== null}
                        onClick={() =>
                          navigate(`/admin/orders/${order.orderId}`)
                        }
                      >
                        View
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="orders-results-count">
        Showing {filteredOrders.length} of {orders.length} orders
      </p>

    </div>
  );
}

export default AdminOrders;
