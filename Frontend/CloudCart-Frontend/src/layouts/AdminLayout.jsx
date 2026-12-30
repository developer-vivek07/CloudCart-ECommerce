
import { NavLink, Outlet } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          CloudCart
          <span>ADMIN PANEL</span>
        </div>

        <nav className="admin-sidebar-nav">
          <NavLink to="/admin/dashboard" end>
            Dashboard
          </NavLink>

          <NavLink to="/admin/products">
            Products
          </NavLink>

          <NavLink to="/admin/categories">
            Categories
          </NavLink>

          <NavLink to="/admin/orders">
            Orders
          </NavLink>

          <NavLink to="/admin/users">
            Users
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <NavLink to="/">Visit Store</NavLink>
        </div>
      </aside>

      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
