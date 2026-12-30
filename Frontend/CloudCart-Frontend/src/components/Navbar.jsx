
import { Link, useNavigate } from "react-router-dom";

function Navbar({ cartCount = 0 }) {
  const navigate = useNavigate();

  const token = localStorage.getItem("token")?.trim();
  const role = localStorage.getItem("role")?.trim().toUpperCase();

  const isLoggedIn = Boolean(token);
  const isAdmin = isLoggedIn && role === "ADMIN";

  const handleLogout = () => {
    [
      "token",
      "userId",
      "userName",
      "userEmail",
      "role"
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        CloudCart
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>

        <Link to="/cart" className="cart-link">
          Cart
          <span className="cart-count">
            {Number(cartCount) || 0}
          </span>
        </Link>

        {!isLoggedIn && <Link to="/login">Login</Link>}

        {isLoggedIn && !isAdmin && (
          <>
            <Link to="/my-orders">My Orders</Link>
            <Link to="/profile">My Profile</Link>
            <Link to="/change-password">Change Password</Link>
          </>
        )}

        {isAdmin && (
          <>
            <Link to="/admin/dashboard">Dashboard</Link>
            <Link to="/admin/products">Products</Link>
            <Link to="/admin/categories">Categories</Link>
            <Link to="/admin/orders">Orders</Link>
            <Link to="/admin/users">Users</Link>
          </>
        )}

        {isLoggedIn && (
          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
