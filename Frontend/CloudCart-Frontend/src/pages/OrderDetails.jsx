
import { useEffect, useState } from "react";
import {
  useParams,
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";
import axios from "axios";
import "./OrderDetails.css";

function OrderDetails() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = location.pathname.startsWith("/admin");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatPrice = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2
    });
  };

  const formatStatus = (value) => {
    if (!value) return "N/A";

    return value
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const fetchOrder = async () => {
    setLoading(true);
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!orderId || !/^\d+$/.test(orderId)) {
      setError("Invalid order ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(
        `http://localhost:9090/api/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setOrder(response.data);
    } catch (err) {
      console.error("Order Details Error:", err);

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
        "Unable to load order details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="order-details-page">
        <div className="order-details-message">
          Loading order details...
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-page">
        <div className="order-details-message">
          <h2>{error || "Order not found."}</h2>

          <button onClick={fetchOrder}>
            Try Again
          </button>

          <p>
            <Link to={isAdmin ? "/admin/orders" : "/my-orders"}>
              ← Back to Orders
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const status = (order.orderStatus || "unknown").toLowerCase();

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="order-details-page">
      <Link
        className="order-back-link"
        to={isAdmin ? "/admin/orders" : "/my-orders"}
      >
        ← Back to {isAdmin ? "Manage Orders" : "My Orders"}
      </Link>

      <div className="order-details-heading">
        <div>
          <h1>Order Details</h1>
          <p>Review your order information and purchases.</p>
        </div>

        <span className={`details-status ${status}`}>
          {formatStatus(order.orderStatus)}
        </span>
      </div>

      <div className="order-details-card">
        <div className="details-order-header">
          <div>
            <span>ORDER NUMBER</span>
            <h2>#{order.orderId}</h2>
          </div>

          <div className="details-order-date">
            <span>ORDER DATE</span>
            <strong>
              {order.orderDate
                ? new Date(order.orderDate).toLocaleString("en-IN")
                : "N/A"}
            </strong>
          </div>
        </div>

        <div className="details-section">
          <h3>Customer Information</h3>

          <div className="details-info-grid">
            <div>
              <span>Customer Name</span>
              <strong>{order.customerName || "N/A"}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{order.email || "N/A"}</strong>
            </div>

            <div className="details-address">
              <span>Shipping Address</span>
              <strong>{order.shippingAddress || "N/A"}</strong>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h3>Ordered Products</h3>

          {items.length === 0 ? (
            <p>No product information available.</p>
          ) : (
            <div className="details-products">
              {items.map((item, index) => (
                <div
                  className="details-product"
                  key={`${item.productId}-${index}`}
                >
                  <div>
                    <strong>{item.productName || "Product"}</strong>
                    <p>Quantity: {item.quantity}</p>
                    <p>Unit Price: {formatPrice(item.price)}</p>
                  </div>

                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="details-total">
          <span>Total Amount</span>
          <strong>{formatPrice(order.totalAmount)}</strong>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
