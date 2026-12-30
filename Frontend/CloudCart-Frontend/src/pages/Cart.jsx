
import { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Cart({ cartItems = [], onCartChange }) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingProduct, setUpdatingProduct] = useState(null);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");

  const api = useMemo(() => {
    return axios.create({
      baseURL: "http://localhost:9090/api/cart",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }, [token]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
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

  const fetchCart = useCallback(async () => {
    if (!userId || !token) {
      setError("Please login to view your cart.");
      setLoading(false);
      return;
    }

    try {
      setError("");

      const response = await api.get(`/${userId}`);

      onCartChange(response.data.items || []);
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
  }, [api, userId, token, onCartChange, navigate]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (productId, quantity) => {
    if (updatingProduct !== null) return;

    try {
      setUpdatingProduct(productId);
      setError("");

      if (quantity <= 0) {
        await api.delete("/remove", {
          params: { userId, productId }
        });
      } else {
        await api.put("/update", null, {
          params: { userId, productId, quantity }
        });
      }

      await fetchCart();
    } catch (err) {
      console.error(
        "Update Cart Error:",
        err.response?.data || err.message
      );

      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
          "Unable to update cart."
        );
      }
    } finally {
      setUpdatingProduct(null);
    }
  };

  const removeItem = async (productId) => {
    if (updatingProduct !== null) return;

    try {
      setUpdatingProduct(productId);
      setError("");

      await api.delete("/remove", {
        params: { userId, productId }
      });

      await fetchCart();
    } catch (err) {
      console.error(
        "Remove Cart Error:",
        err.response?.data || err.message
      );

      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
          "Unable to remove product."
        );
      }
    } finally {
      setUpdatingProduct(null);
    }
  };

  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.subtotal || 0),
    0
  );

  const totalQuantity = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  if (loading) {
    return (
      <div className="cart-page">
        <div className="products-message">
          <div className="products-spinner"></div>
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error && cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="products-message products-error">
          <h3>{error}</h3>

          {!token && (
            <Link to="/login">Login Now</Link>
          )}

          {token && (
            <button
              type="button"
              className="view-details-btn"
              onClick={() => {
                setLoading(true);
                fetchCart();
              }}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-heading">
        <div>
          <span className="products-eyebrow">
            YOUR SHOPPING BAG
          </span>

          <h1>My Shopping Cart</h1>

          <p>
            Review your items before placing your order.
          </p>
        </div>

        <span className="products-count">
          {cartItems.length} Items
        </span>
      </div>

      {error && (
        <p className="products-error">{error}</p>
      )}

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <span className="empty-cart-icon">🛒</span>

          <h2>Your Cart is Empty</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
          </p>

          <Link to="/" className="shop-btn">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-content">
            {cartItems.map((item) => (
              <div
                className="cart-item"
                key={item.productId}
              >
                <div className="cart-item-icon">🛍️</div>

                <div className="cart-item-info">
                  <h3>{item.productName}</h3>

                  <p className="cart-item-price">
                    ₹{formatPrice(item.price)}
                  </p>

                  <div className="quantity-controls">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.productName}`}
                      disabled={updatingProduct !== null}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </button>

                    <span>
                      {updatingProduct === item.productId
                        ? "..."
                        : item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.productName}`}
                      disabled={updatingProduct !== null}
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions">
                  <strong>
                    ₹{formatPrice(item.subtotal)}
                  </strong>

                  <button
                    type="button"
                    className="remove-cart-btn"
                    disabled={updatingProduct !== null}
                    onClick={() => removeItem(item.productId)}
                  >
                    {updatingProduct === item.productId
                      ? "Updating..."
                      : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Items</span>
              <span>{totalQuantity}</span>
            </div>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <strong>₹{formatPrice(totalPrice)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <span>Calculated at checkout</span>
            </div>

            <div className="cart-summary-total">
              <span>Total</span>
              <strong>₹{formatPrice(totalPrice)}</strong>
            </div>

            <Link
              to="/checkout"
              className="cart-checkout-link"
            >
              Proceed to Checkout
            </Link>

            <Link
              to="/"
              className="continue-shopping-link"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
