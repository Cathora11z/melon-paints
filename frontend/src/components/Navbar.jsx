import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/melon-logo.png";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { totalItems } = useCart();

  const close = () => setOpen(false);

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
        <NavLink to="/login" onClick={close}>Login</NavLink>
        <NavLink to="/register" onClick={close}>Register</NavLink>

        <NavLink to="/cart" className="cart-link" onClick={close}>
          Cart ({totalItems})
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;