import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/melon-logo.png";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import "./Navbar.css";

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const firstName = user?.name?.split(" ")[0];

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo" onClick={close}>
        <img src={logo} alt="Melon Paints" />
      </Link>

      <button
        className="navbar-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Menu"
      >
        ☰
      </button>

      <nav className={open ? "navbar-links open" : "navbar-links"}>
        <NavLink to="/" onClick={close}>Home</NavLink>
        <NavLink to="/products" onClick={close}>Products</NavLink>
        <NavLink to="/about" onClick={close}>About</NavLink>
        <NavLink to="/contact" onClick={close}>Contact</NavLink>

        {user && <NavLink to="/orders" onClick={close}>Orders</NavLink>}
        {user?.role === "admin" && (
  <NavLink to="/admin" onClick={close}>Admin</NavLink>
)}

        {user ? (
          <div className="nav-account">
            {firstName && <span className="nav-user">Hi, {firstName}</span>}
            <button
              className="nav-logout"
              onClick={() => {
                logout();
                close();
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <NavLink to="/login" onClick={close}>Login</NavLink>
        )}

        <NavLink to="/cart" className="cart-link" onClick={close}>
          Cart ({totalItems})
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;