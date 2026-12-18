import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./CustomerNavbar.css";

function CustomerNavbar() {
  const { logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="customer-navbar">
      <Link to="/dashboard" className="customer-navbar-logo">
        MELON <span>PAINTS</span>
      </Link>

      <nav className="customer-navbar-links">
        <NavLink to="/dashboard">My Account</NavLink>
        <NavLink to="/products">Shop</NavLink>
        <NavLink to="/orders">My Orders</NavLink>

        <NavLink to="/cart" className="customer-cart-link">
          My Cart ({totalItems})
        </NavLink>
      </nav>

      <button
        className="customer-navbar-logout"
        onClick={handleLogout}
      >
        Logout
      </button>
    </header>
  );
}

export default CustomerNavbar;