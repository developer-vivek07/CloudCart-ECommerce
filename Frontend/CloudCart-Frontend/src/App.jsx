
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";

import Navbar from "./components/Navbar";
import Categories from "./components/Categories";
import Products from "./components/Products";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import ProtectedRoute from "./components/ProtectedRoute";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import OrderSuccess from "./pages/OrderSuccess";
import ProductDetails from "./pages/ProductDetails";

import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import AdminCategories from "./pages/AdminCategories";
import AdminOrders from "./pages/AdminOrders";
import AdminUsers from "./pages/AdminUsers";

import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";

import AdminLayout from "./layouts/AdminLayout";

import "./App.css";

function Home({
  onAddToCart,
  selectedCategoryName,
  onSelectCategory
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>
            Discover Your
            <span> Shopping World</span>
          </h1>

          <p>
            Find amazing products at great prices.
            Shop smarter with CloudCart.
          </p>

          <button
            type="button"
            className="shop-btn"
            onClick={() =>
              document.getElementById("products")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            Shop Now
          </button>
        </div>
      </section>

      <Categories onSelectCategory={onSelectCategory} />

      <Products
        onAddToCart={onAddToCart}
        selectedCategoryName={selectedCategoryName}
      />
    </>
  );
}

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [selectedCategoryName, setSelectedCategoryName] = useState("");

  const fetchCart = useCallback(async () => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (!token || !userId) {
      setCartItems([]);
      return;
    }

    try {
      const response = await axios.get(
        `http://localhost:9090/api/cart/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCartItems(response.data.items || []);
    } catch (error) {
      console.error(
        "Fetch Cart Error:",
        error.response?.data || error.message
      );
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleAddToCart = async (product, quantity = 1) => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      if (!token || !userId) {
        alert("Please login before adding products to cart.");
        return;
      }

      await axios.post(
        "http://localhost:9090/api/cart/add",
        null,
        {
          params: {
            userId,
            productId: product.id,
            quantity
          },
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await fetchCart();

      alert("Product added to cart successfully!");
    } catch (error) {
      console.error(
        "Add to Cart Error:",
        error.response?.data || error.message
      );

      const data = error.response?.data;

      const message =
        typeof data === "string"
          ? data
          : data?.message ||
            data?.error ||
            "Unable to add product to cart.";

      alert(message);
      throw error;
    }
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  return (
    <BrowserRouter>
      <Navbar cartCount={cartCount} />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              onAddToCart={handleAddToCart}
              selectedCategoryName={selectedCategoryName}
              onSelectCategory={setSelectedCategoryName}
            />
          }
        />

        <Route
          path="/products"
          element={
            <Products
              onAddToCart={handleAddToCart}
              selectedCategoryName={selectedCategoryName}
            />
          }
        />

        <Route
          path="/login"
          element={<Login onLoginSuccess={fetchCart} />}
        />

        <Route
          path="/product/:id"
          element={
            <ProductDetails onAddToCart={handleAddToCart} />
          }
        />

        <Route
          path="/cart"
          element={
            <Cart
              cartItems={cartItems}
              onCartChange={setCartItems}
            />
          }
        />

        <Route
          path="/order-details/:orderId"
          element={<OrderDetails />}
        />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/checkout"
            element={<Checkout cartItems={cartItems} />}
          />

          <Route
            path="/order-success/:orderId"
            element={<OrderSuccess />}
          />

          <Route path="/my-orders" element={<MyOrders />} />

          <Route path="/profile" element={<Profile />} />

          <Route
            path="/change-password"
            element={<ChangePassword />}
          />
        </Route>

        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/products"
              element={<AdminProducts />}
            />

            <Route
              path="/admin/products/add"
              element={<AddProduct />}
            />

            <Route
              path="/admin/products/edit/:id"
              element={<EditProduct />}
            />

            <Route
              path="/admin/categories"
              element={<AdminCategories />}
            />

            <Route
              path="/admin/orders"
              element={<AdminOrders />}
            />

            <Route
              path="/admin/orders/:orderId"
              element={<OrderDetails />}
            />

            <Route
              path="/admin/users"
              element={<AdminUsers />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
