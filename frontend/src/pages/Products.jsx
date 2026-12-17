import { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard";
import api, { withImage } from "../api";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.map((c) => c.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");

    api
      .get("/products", {
        params: {
          search,
          category: category === "All" ? "" : category,
        },
      })
      .then((res) => setProducts(res.data.map(withImage)))
      .catch(() => setError("Could not load products. Please try again."))
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <section className="products-page">
      <h1>Our Products</h1>

      <div className="products-controls">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="category-filters">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              className={c === category ? "filter-btn active" : "filter-btn"}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="no-results">Loading products...</p>}
      {error && <p className="no-results">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="no-results">No products found.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="products-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Products;