
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async () => {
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
      setLoading(true);
      setError("");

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
      console.error("Order Success Error:", err);

      if (err.response?.status === 401) {
        ["token", "userId", "userName", "userEmail", "role"].forEach(
          (key) => localStorage.removeItem(key)
        );

        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.status === 403
          ? "You are not authorized to view this order."
          : "Unable to load order information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId, navigate]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2
    });

  if (loading) {
    return (
      <main className="checkout-wrapper">
        <section className="order-result">
          <div className="checkout-spinner" />
          <h2>Loading your order...</h2>
        </section>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="checkout-wrapper">
        <section className="order-result">
          <div className="result-icon pending">!</div>
          <h1>Order Information</h1>
          <p className="result-description">
            {error || "Order not found."}
          </p>

          <button
            className="checkout-primary-btn"
            onClick={fetchOrder}
          >
            Try Again
          </button>

          <Link className="checkout-primary-btn" to="/my-orders">
            View My Orders
          </Link>
        </section>
      </main>
    );
  }

  const confirmed = order.orderStatus === "CONFIRMED";

  return (
    <main className="checkout-wrapper">
      <section className="order-result">
        <div className={`result-icon ${confirmed ? "success" : "pending"}`}>
          {confirmed ? "✓" : "!"}
        </div>

        <p className="checkout-eyebrow">
          CLOUDCART ORDER
        </p>

        <h1>
          {confirmed
            ? "Payment Successful!"
            : "Order Status"}
        </h1>

        <p className="result-description">
          {confirmed
            ? "Thank you! Your payment has been verified and your order is confirmed."
            : "Your order details are available below. The current order status is shown."}
        </p>

        <div className="order-result-details">
          <div>
            <span>Order ID</span>
            <strong>#{order.orderId}</strong>
          </div>

          <div>
            <span>Order Date</span>
            <strong>
              {order.orderDate
                ? new Date(order.orderDate).toLocaleDateString("en-IN")
                : "N/A"}
            </strong>
          </div>

          <div>
            <span>Order Status</span>
            <strong className={confirmed ? "status-success" : "status-pending"}>
              {order.orderStatus || "N/A"}
            </strong>
          </div>

          <div>
            <span>Total Amount</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>
        </div>

        <div className="order-success-actions">
          <Link
            className="checkout-primary-btn"
            to={`/order-details/${order.orderId}`}
          >
            View Order Details
          </Link>

          <Link
            className="checkout-primary-btn"
            to="/my-orders"
          >
            My Orders
          </Link>

          <Link
            className="checkout-primary-btn"
            to="/products"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

export default OrderSuccess;
