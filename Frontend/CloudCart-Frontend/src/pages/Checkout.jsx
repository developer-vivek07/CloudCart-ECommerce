
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

const API = "http://localhost:9090/api";

function Checkout() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const handleAuthError = (err) => {
    if (err.response?.status === 401) {
      ["token", "userId", "userName", "userEmail", "role"].forEach(
        (key) => localStorage.removeItem(key)
      );

      navigate("/login", { replace: true });
      return true;
    }

    return false;
  };

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await axios.get(
          `${API}/cart/${userId}`,
          authConfig
        );

        setCartItems(response.data.items || []);
      } catch (err) {
        console.error(
          "Cart Error:",
          err.response?.data || err.message
        );

        if (!handleAuthError(err)) {
          setError(
            err.response?.data?.message ||
            "Unable to load your cart. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    if (userId && token) {
      fetchCart();
    } else {
      setLoading(false);
      navigate("/login", { replace: true });
    }
  }, []);

  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.subtotal || 0),
    0
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const cleanAddress = address.trim();

    if (cleanAddress.length < 10) {
      setError("Please enter a complete shipping address.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await axios.post(
        `${API}/orders/place`,
        null,
        {
          params: {
            userId,
            shippingAddress: cleanAddress
          },
          ...authConfig
        }
      );

      setCreatedOrder(response.data);
    } catch (err) {
      console.error(
        "Order Error:",
        err.response?.data || err.message
      );

      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
          "Unable to place your order."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async () => {
    if (!createdOrder?.orderId || paying) return;

    try {
      setPaying(true);
      setError("");
      setPaymentMessage("");

      if (!window.Razorpay) {
        throw new Error(
          "Payment service is not loaded. Please refresh the page."
        );
      }

      await axios.post(
        `${API}/payments/create/${createdOrder.orderId}`,
        null,
        authConfig
      );

      const checkoutResponse = await axios.get(
        `${API}/payments/checkout/${createdOrder.orderId}`,
        authConfig
      );

      const checkout = checkoutResponse.data;

      const options = {
        key: checkout.razorpayKeyId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "CloudCart",
        description: `Payment for Order #${createdOrder.orderId}`,
        order_id: checkout.razorpayOrderId,

        handler: async function (response) {
          try {
            const verification = await axios.post(
              `${API}/payments/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              authConfig
            );

            console.log(
              "Payment Verification:",
              verification.data
            );

            navigate(`/order-success/${createdOrder.orderId}`, {
  replace: true
});

          } catch (err) {
            console.error(
              "Payment Verification Error:",
              err.response?.data || err.message
            );

            if (!handleAuthError(err)) {
              setError(
                "Payment verification failed. Please contact support before retrying."
              );
            }
          } finally {
            setPaying(false);
          }
        },

        prefill: {
          email: localStorage.getItem("userEmail") || ""
        },

        theme: {
          color: "#183b35"
        },

        modal: {
          ondismiss: function () {
            setPaymentMessage(
              "Payment window closed. Your order is still pending."
            );

            setPaying(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment Failed:", response.error);

        setError(
          response.error.description ||
          "Payment failed. Please try again."
        );

        setPaying(false);
      });

      razorpay.open();

    } catch (err) {
      console.error(
        "Razorpay Error:",
        err.response?.data || err.message
      );

      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to start payment."
        );
      }

      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="checkout-status">
        <div className="checkout-spinner"></div>
        <p>Preparing your checkout...</p>
      </div>
    );
  }

  if (createdOrder) {
    const confirmed = createdOrder.orderStatus === "CONFIRMED";

    return (
      <main className="checkout-wrapper">
        <section className="order-result">
          <div className={`result-icon ${confirmed ? "success" : "pending"}`}>
            {confirmed ? "✓" : "₹"}
          </div>

          <p className="checkout-eyebrow">CLOUDCART ORDER</p>

          <h1>
            {confirmed ? "Payment Confirmed!" : "Your Order Is Created"}
          </h1>

          <p className="result-description">
            {paymentMessage ||
              "Your order has been placed. Complete the payment to confirm it."}
          </p>

          <div className="order-result-details">
            <div>
              <span>Order ID</span>
              <strong>#{createdOrder.orderId}</strong>
            </div>

            <div>
              <span>Order Status</span>
              <strong className={confirmed ? "status-success" : "status-pending"}>
                {createdOrder.orderStatus}
              </strong>
            </div>

            <div>
              <span>Total Amount</span>
              <strong>
                ₹{Number(createdOrder.totalAmount).toFixed(2)}
              </strong>
            </div>
          </div>

          {error && <p className="checkout-error">{error}</p>}

          {!confirmed && (
            <button
              type="button"
              className="checkout-primary-btn"
              onClick={handlePayment}
              disabled={paying}
            >
              {paying ? "Preparing Payment..." : "Pay Now"}
            </button>
          )}

          {confirmed && (
            <>
              <p className="confirmed-note">
                Thank you for shopping with CloudCart.
              </p>

              <Link
                className="checkout-primary-btn"
                to="/my-orders"
              >
                View My Orders
              </Link>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="checkout-wrapper">
      <div className="checkout-heading">
        <p className="checkout-eyebrow">ALMOST THERE</p>
        <h1>Complete your order</h1>
        <p>Review your items and provide your delivery address.</p>
      </div>

      {error && <p className="checkout-error">{error}</p>}

      {cartItems.length === 0 ? (
        <section className="checkout-empty">
          <div className="empty-icon">🛍️</div>
          <h2>Your cart is empty</h2>
          <p>Add something you love before checking out.</p>
          <Link to="/">Continue Shopping</Link>
        </section>
      ) : (
        <form className="checkout-layout" onSubmit={handleSubmit}>
          <section className="checkout-left">
            <div className="checkout-panel">
              <div className="panel-heading">
                <span className="step-number">01</span>
                <div>
                  <h2>Delivery details</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <label htmlFor="shipping-address">
                Complete shipping address
              </label>

              <textarea
                id="shipping-address"
                className="shipping-textarea"
                placeholder="House / Flat No., Street, Area, City, State, PIN Code"
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  setError("");
                }}
                required
                minLength={10}
                rows={5}
              />

              <p className="field-hint">
                Please include your PIN code and a nearby landmark.
              </p>
            </div>

            <div className="checkout-panel">
              <div className="panel-heading">
                <span className="step-number">02</span>
                <div>
                  <h2>Payment method</h2>
                  <p>Secure online payment through Razorpay.</p>
                </div>
              </div>

              <div className="payment-method">
                <span className="payment-symbol">₹</span>
                <div>
                  <strong>Online Payment</strong>
                  <p>UPI, cards and other supported methods</p>
                </div>
                <span className="payment-secure">Secure</span>
              </div>
            </div>
          </section>

          <aside className="checkout-right">
            <div className="checkout-panel summary-panel">
              <h2>Your order</h2>

              <p className="summary-count">
                {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
              </p>

              <div className="summary-items">
                {cartItems.map((item) => (
                  <div className="summary-item" key={item.productId}>
                    <div className="summary-product">
                      <strong>{item.productName}</strong>
                      <span>Qty: {item.quantity}</span>
                    </div>

                    <strong>
                      ₹{Number(item.subtotal || 0).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-total">
                <span>Total amount</span>
                <strong>₹{totalPrice.toFixed(2)}</strong>
              </div>

              <button
                type="submit"
                className="checkout-primary-btn"
                disabled={submitting || cartItems.length === 0}
              >
                {submitting ? "Placing Order..." : "Place Order"}
                {!submitting && <span>→</span>}
              </button>

              <p className="checkout-secure-note">
                Your order details are securely processed.
              </p>
            </div>
          </aside>
        </form>
      )}
    </main>
  );
}

export default Checkout;
