
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./ProductDetails.css";

function ProductDetails({ onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setError("Invalid product ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setProduct(null);

        const response = await axios.get(
          "http://localhost:9090/api/products"
        );

        if (!isMounted) return;

        const foundProduct = response.data.find(
          (item) => String(item.id) === String(id)
        );

        if (!foundProduct || !foundProduct.active) {
          setError("Product not found or unavailable.");
          return;
        }

        setProduct(foundProduct);
        setQuantity(1);
      } catch (err) {
        if (!isMounted) return;

        console.error(
          "Product Details Error:",
          err.response?.data || err.message
        );

        setError("Unable to load product details.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const stock = Number(product?.stock) || 0;
  const price = Number(product?.price) || 0;
  const totalPrice = price * quantity;

  const isOutOfStock = stock <= 0;
  const isInvalidQuantity =
    quantity < 1 || quantity > stock;

  const handleQuantityChange = (newQuantity) => {
    if (
      newQuantity < 1 ||
      newQuantity > stock ||
      adding
    ) {
      return;
    }

    setQuantity(newQuantity);
    setMessage("");
  };

  const handleAddToCart = async () => {
    if (adding) return;

    if (!localStorage.getItem("token")) {
      navigate("/login", {
        state: { from: { pathname: `/product/${id}` } }
      });
      return;
    }

    if (isOutOfStock || isInvalidQuantity) {
      setMessage("Please select a valid quantity.");
      return;
    }

    try {
      setAdding(true);
      setMessage("");

      await onAddToCart(product, quantity);

      setMessage("Product added to cart successfully!");
    } catch (err) {
      console.error(
        "Add to Cart Error:",
        err.response?.data || err.message
      );

      setMessage("Unable to add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="product-details-message">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details-message">
        <h2>{error || "Product not found."}</h2>

        <button
          type="button"
          onClick={() => navigate("/")}
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <section className="product-details-page">
      <button
        type="button"
        className="back-products-btn"
        onClick={() => navigate("/")}
      >
        ← Back to Products
      </button>

      <div className="product-details-container">
        <div className="product-details-image">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";

                const fallback =
                  e.currentTarget.nextElementSibling;

                if (fallback) {
                  fallback.style.display = "flex";
                }
              }}
            />
          ) : null}

          <div
            className="details-image-fallback"
            style={{
              display: product.imageUrl ? "none" : "flex"
            }}
          >
            🛍️
          </div>
        </div>

        <div className="product-details-info">
          <span className="details-category">
            {product.category?.name || "General"}
          </span>

          <h1>{product.name}</h1>

          <div className="details-price">
            ₹
            {price.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>

          <p className="details-description">
            {product.description ||
              "Quality product from CloudCart."}
          </p>

          <div
            className={`details-stock ${
              isOutOfStock ? "out-of-stock" : ""
            }`}
          >
            {isOutOfStock
              ? "✕ Out of Stock"
              : `✓ In Stock (${stock} available)`}
          </div>

          {!isOutOfStock && (
            <>
              <div className="details-quantity">
                <label>Quantity</label>

                <div className="quantity-control">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1 || adding}
                    onClick={() =>
                      handleQuantityChange(quantity - 1)
                    }
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= stock || adding}
                    onClick={() =>
                      handleQuantityChange(quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="details-total-price">
                Total Price: ₹
                {totalPrice.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>

              <button
                type="button"
                className="details-add-cart-btn"
                onClick={handleAddToCart}
                disabled={
                  adding || isInvalidQuantity || isOutOfStock
                }
              >
                {adding ? "Adding..." : "+ Add to Cart"}
              </button>
            </>
          )}

          {message && (
            <p
              className={`details-message ${
                message.includes("successfully")
                  ? "success"
                  : "error"
              }`}
              role="status"
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
