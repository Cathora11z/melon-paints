import { Link } from "react-router-dom";
import heroImage from "../assets/hero-painter.PNG";
import ProductCard from "../components/ProductCard";
import { useEffect, useState } from "react";
import api, { withImage } from "../api";
import "./Home.css";

const categories = [
  { name: "Paints", icon: "🎨" },
  { name: "Brushes & Rollers", icon: "🖌️" },
  { name: "Wallpaper", icon: "🧱" },
  { name: "Marble", icon: "🪨" },
  { name: "Carpet", icon: "🏠" },
  { name: "Decor", icon: "✨" },
];

const reasons = [
  { title: "Quality Products", text: "Durable paints and supplies for lasting results." },
  { title: "Wide Colour Range", text: "Thousands of shades to match your style." },
  { title: "Fast Delivery", text: "Order online and get it delivered to your door." },
  { title: "Expert Advice", text: "Friendly guidance for every painting project." },
];

function Home() {const [featured, setFeatured] = useState([]);

useEffect(() => {
  api
    .get("/products")
    .then((res) => setFeatured(res.data.slice(0, 4).map(withImage)))
    .catch(() => {});
}, []);
  return (
  
    <>
      <section
        className="hero"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="hero-overlay">
          <h1>Colour Your World</h1>
          <p>
            Quality paints, brushes, rollers and home interior supplies,
            delivered to your door.
          </p>
          <Link to="/products" className="hero-button">
            SHOP NOW →
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Shop by Category</h2>
        <div className="category-grid">
          {categories.map((c) => (
            <Link to="/products" className="category-card" key={c.name}>
              <span className="category-icon">{c.icon}</span>
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-light">
        <h2 className="section-title">Featured Products</h2>
        <div className="product-grid">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="center">
          <Link to="/products" className="outline-button">
            View All Products
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Why Choose Melon Paints</h2>
        <div className="reasons-grid">
          {reasons.map((r) => (
            <div className="reason-card" key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-light about-teaser">
        <h2 className="section-title">About Melon Paints</h2>
        <p>
          Melon Paints is a painting company that helps homeowners,
          decorators and contractors bring colour into their spaces. Beyond
          paint, we supply rollers, brushes, wallpaper, marble, carpet and
          other interior design materials.
        </p>
        <Link to="/about" className="outline-button">
          Learn More
        </Link>
      </section>

      <section className="cta">
        <h2>Ready to transform your space?</h2>
        <Link to="/products" className="hero-button">
          Start Shopping
        </Link>
      </section>
    </>
  );
}

export default Home;