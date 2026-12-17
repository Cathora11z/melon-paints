import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h3>Melon Paints</h3>
          <p>Colour Your World. Quality paints and home interior supplies.</p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h4>Contact</h4>
          <p>Your Indepencelayout here</p>
          <p>Your 08103647587 here</p>
          <p>Your chijiokedorcas1@gmail.com here</p>
        </div>
      </div>

      <p className="footer-bottom">
        © {new Date().getFullYear()} Melon Paints. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;