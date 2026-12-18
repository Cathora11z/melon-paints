import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminNavbar.css";

function AdminNavbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="admin-navbar">
      <Link to="/admin" className="admin-navbar-logo">
        MELON <span>PAINTS</span>
      </Link>

      <div className="admin-navbar-right">
        <Link to="/admin" className="admin-navbar-dashboard">
          Admin Dashboard
        </Link>

        <button
          type="button"
          className="admin-navbar-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminNavbar;