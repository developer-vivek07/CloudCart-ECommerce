
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Products({ onAddToCart, selectedCategoryName }) {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("DEFAULT");
  const [addingProduct, setAddingProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "http://localhost:9090/api/products"
        );

        setProducts(
          response.data.filter(
            (product) => product.active && Number(product.stock) > 0
          )
        );
      } catch (err) {
        console.error(
          "Products API Error:",
          err.response?.data || err.message
        );

        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    return [
      ...new Map(
        products
          .filter((product) => product.category)
          .map((product) => [
            product.category.id,
            product.category
          ])
      ).values()
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = (product.name || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesCategory = selectedCategoryName
        ? product.category?.name?.toLowerCase() ===
          selectedCategoryName.toLowerCase()
        : selectedCategory === "ALL" ||
          String(product.category?.id) === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (sortOrder === "LOW_TO_HIGH") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sortOrder === "HIGH_TO_LOW") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    return result;
  }, [products, search, selectedCategory, selectedCategoryName, sortOrder]);

  const handleAddToCart = async (product) => {
    if (addingProduct !== null) return;

    try {
      setAddingProduct(product.id);

      await onAddToCart({
        ...product,
        icon: "🛍️"
      });
    } catch (err) {
      console.error("Add to Cart Error:", err);
    } finally {
      setAddingProduct(null);
    }
  };

  return (
    <section className="products" id="products">

      <div className="products-heading">
        <div>
          <span className="products-eyebrow">OUR COLLECTION</span>
          <h2>Explore Our Products</h2>
          <p>Discover quality products at great prices.</p>
        </div>

        {!loading && !error && (
          <span className="products-count">
            {filteredProducts.length} Products
          </span>
        )}
      </div>

      <div className="product-filters">

        <div className="filter-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          disabled={Boolean(selectedCategoryName)}
        >
          <option value="ALL">All Categories</option>

          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="DEFAULT">Default Sorting</option>
          <option value="LOW_TO_HIGH">Price: Low to High</option>
          <option value="HIGH_TO_LOW">Price: High to Low</option>
        </select>

      </div>

      {loading && (
        <div className="products-message">
          <div className="products-spinner"></div>
          <p>Loading products...</p>
        </div>
      )}

      {error && (
        <div className="products-message products-error">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="products-message">
          <span>🔍</span>
          <h3>No products found</h3>
          <p>Try another search or category.</p>
        </div>
      )}

      <div className="product-grid">

        {!loading && !error && filteredProducts.map((product) => (
          <div className="product-card" key={product.id}>

            <div className="product-image">
              {product.imageUrl ? (
                <>
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";

                      const fallback = e.currentTarget.nextElementSibling;

                      if (fallback) {
                        fallback.style.display = "flex";
                      }
                    }}
                  />

                  <span
                    className="product-image-fallback"
                    style={{ display: "none" }}
                  >
                    🛍️
                  </span>
                </>
              ) : (
                <span className="product-image-fallback">
                  🛍️
                </span>
              )}
            </div>

            <div className="product-info">

              <div className="product-meta">
                <span className="product-category">
                  {product.category?.name || "General"}
                </span>

                <span className="product-stock">
                  In Stock: {product.stock}
                </span>
              </div>

              <h3>{product.name}</h3>

              <p className="product-description">
                {product.description || "Quality product from CloudCart."}
              </p>

              <div className="product-card-footer">
                <p className="product-price">
                  ₹{Number(product.price).toFixed(2)}
                </p>

                <button
                  type="button"
                  className="add-cart-btn"
                  disabled={addingProduct !== null}
                  onClick={() => handleAddToCart(product)}
                >
                  {addingProduct === product.id
                    ? "Adding..."
                    : "+ Add to Cart"}
                </button>
              </div>

              <button
                type="button"
                className="view-details-btn"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                View Details →
              </button>

            </div>
          </div>
        ))}

      </div>
    </section>
  );
}

export default Products;
