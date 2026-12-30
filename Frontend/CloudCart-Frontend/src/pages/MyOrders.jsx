
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [cancellingOrder, setCancellingOrder] = useState(null);

  const navigate = useNavigate();

  const clearAuthAndRedirect = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  }, [navigate]);

  const fetchOrders = useCallback(async () => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    if (!userId || !token) {
      clearAuthAndRedirect();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `http://localhost:9090/api/orders/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid orders response.");
      }

      setOrders(response.data);
    } catch (err) {
      console.error(
        "Fetch Orders Error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        clearAuthAndRedirect();
        return;
      }

      setError(
        err.response?.status === 403
          ? "Access denied. You cannot view these orders."
          : "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [clearAuthAndRedirect]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel || cancellingOrder !== null) return;

    const token = localStorage.getItem("token");

    if (!token) {
      clearAuthAndRedirect();
      return;
    }

    try {
      setCancellingOrder(orderId);

      await axios.delete(
        `http://localhost:9090/api/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.alert("Order cancelled successfully!");
      await fetchOrders();
    } catch (err) {
      console.error(
        "Cancel Order Error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        clearAuthAndRedirect();
        return;
      }

      window.alert(
        err.response?.data?.message ||
        "Unable to cancel order. Please try again."
      );
    } finally {
      setCancellingOrder(null);
    }
  };

  const filteredOrders = useMemo(() => {
    if (filter === "ALL") return orders;

    return orders.filter(
      (order) => order.orderStatus === filter
    );
  }, [orders, filter]);

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (loading) {
    return (
      <div className="my-orders orders-message">
        <div className="orders-loader" />
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-orders orders-message">
        <h2>{error}</h2>

        <button
          className="view-details-btn"
          onClick={fetchOrders}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="my-orders">
      <div className="orders-page-header">
        <div>
          <span className="orders-eyebrow">YOUR ACCOUNT</span>
          <h1>My Orders</h1>
          <p>Track your purchases and manage your orders.</p>
        </div>

        <button
          className="orders-refresh-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="orders-summary">
        <div>
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>
            {orders.filter(
              (o) => o.orderStatus === "PENDING"
            ).length}
          </strong>
        </div>

        <div>
          <span>Delivered</span>
          <strong>
            {orders.filter(
              (o) => o.orderStatus === "DELIVERED"
            ).length}
          </strong>
        </div>
      </div>

      <div className="orders-filter">
        {[
          "ALL",
          "PENDING",
          "CONFIRMED",
          "SHIPPED",
          "DELIVERED",
          "CANCELLED",
        ].map((status) => (
          <button
            key={status}
            className={filter === status ? "active-filter" : ""}
            onClick={() => setFilter(status)}
          >
            {status === "ALL" ? "All Orders" : status}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="no-orders">
          <div className="empty-order-icon">📦</div>

          <h2>
            {orders.length === 0
              ? "No Orders Yet"
              : "No Matching Orders"}
          </h2>

          <p>
            {orders.length === 0
              ? "Your purchases will appear here after checkout."
              : "Try selecting a different order status."}
          </p>

          {orders.length === 0 && (
            <button onClick={() => navigate("/products")}>
              Explore Products
            </button>
          )}
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <div className="order-card" key={order.orderId}>
              <div className="order-header">
                <div>
                  <span className="order-number-label">
                    ORDER ID
                  </span>

                  <h3>#{order.orderId}</h3>

                  <p>
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleString("en-IN")
                      : "Date unavailable"}
                  </p>
                </div>

                <span
                  className={`order-status ${
                    order.orderStatus?.toLowerCase()
                  }`}
                >
                  {order.orderStatus || "UNKNOWN"}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Customer:</strong>{" "}
                  {order.customerName || "N/A"}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {order.email || "N/A"}
                </p>

                <p>
                  <strong>Shipping Address:</strong>{" "}
                  {order.shippingAddress || "N/A"}
                </p>
              </div>

              <div className="ordered-products-heading">
                <h4>Ordered Products</h4>
                <span>{order.items?.length || 0} Items</span>
              </div>

              <div className="ordered-products">
                {order.items?.map((item, index) => (
                  <div
                    className="ordered-product"
                    key={`${item.productId}-${index}`}
                  >
                    <div>
                      <strong>
                        {item.productName || "Product"}
                      </strong>

                      <p>Quantity: {item.quantity}</p>
                    </div>

                    <div className="product-price">
                      <span>
                        ₹{formatPrice(item.price)}
                      </span>

                      <strong>
                        ₹{formatPrice(item.subtotal)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-total">
                <div>
                  <span>Total Amount</span>
                  <strong>
                    ₹{formatPrice(order.totalAmount)}
                  </strong>
                </div>

                <div className="order-actions">
                  {order.orderStatus === "PENDING" && (
                    <button
                      className="cancel-order-btn"
                      disabled={cancellingOrder !== null}
                      onClick={() =>
                        handleCancelOrder(order.orderId)
                      }
                    >
                      {cancellingOrder === order.orderId
                        ? "Cancelling..."
                        : "Cancel Order"}
                    </button>
                  )}

                  <button
                    className="view-details-btn"
                    onClick={() =>
                      navigate(
                        `/order-details/${order.orderId}`
                      )
                    }
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
