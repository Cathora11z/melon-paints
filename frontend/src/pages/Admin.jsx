import { useEffect, useState } from "react";
import api, { API_URL } from "../api";
import "./Admin.css";

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock_quantity: "",
  category_id: "",
};

function SummaryTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/summary")
      .then((r) => setData(r.data))
      .catch(() => setError("Could not load the summary."));
  }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  return (
    <div className="stat-grid">
      <div className="stat-card">
        <h3>{data.totalOrders}</h3>
        <p>Total Orders</p>
      </div>
      <div className="stat-card">
        <h3>{data.pendingOrders}</h3>
        <p>Pending Orders</p>
      </div>
      <div className="stat-card">
        <h3>₦{data.totalSales.toLocaleString()}</h3>
        <p>Total Sales</p>
      </div>
      <div className="stat-card">
        <h3>{data.totalProducts}</h3>
        <p>Products</p>
      </div>
      <div className="stat-card">
        <h3>{data.lowStock}</h3>
        <p>Low Stock (under 10)</p>
      </div>
    </div>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/products").then((r) => setProducts(r.data));

  useEffect(() => {
    load();
    api.get("/categories").then((r) => setCategories(r.data));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reset = () => {
    setForm(emptyForm);
    setFile(null);
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.name.trim() || form.price === "" || !form.category_id) {
      setError("Name, price and category are required.");
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (file) data.append("image", file);

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, data);
        setMessage("Product updated.");
      } else {
        await api.post("/admin/products", data);
        setMessage("Product added.");
      }
      reset();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the product.");
    }
  };

  const edit = (p) => {
    const cat = categories.find((c) => c.name === p.category);
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description || "",
      price: p.price,
      stock_quantity: p.stock_quantity,
      category_id: cat ? cat.id : "",
    });
    setFile(null);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    setMessage("");
    setError("");
    try {
      await api.delete(`/admin/products/${id}`);
      setMessage("Product deleted.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the product.");
    }
  };

  return (
    <div>
      <form className="admin-form" onSubmit={submit}>
        <h3>{editingId ? "Edit Product" : "Add Product"}</h3>

        <input name="name" placeholder="Product name" value={form.name} onChange={change} />
        <textarea name="description" placeholder="Description" rows="3" value={form.description} onChange={change} />
        <input name="price" type="number" min="0" placeholder="Price (₦)" value={form.price} onChange={change} />
        <input name="stock_quantity" type="number" min="0" placeholder="Stock quantity" value={form.stock_quantity} onChange={change} />

        <select name="category_id" value={form.category_id} onChange={change}>
          <option value="">Choose category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <label className="file-label">
          Product image {editingId && "(leave empty to keep the current one)"}
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
        </label>

        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}

        <div className="admin-actions">
          <button type="submit">{editingId ? "Save Changes" : "Add Product"}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.image_url && (
                    <img className="thumb" src={`${API_URL}${p.image_url}`} alt={p.name} />
                  )}
                </td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>₦{p.price.toLocaleString()}</td>
                <td>{p.stock_quantity}</td>
                <td>
                  <button className="small" onClick={() => edit(p)}>Edit</button>
                  <button className="small danger" onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () =>
    api
      .get("/admin/orders")
      .then((r) => setOrders(r.data))
      .catch(() => setError("Could not load orders."))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    setError("");
    try {
      await api.patch(`/admin/orders/${id}/status`, { status });
      load();
    } catch {
      setError("Could not update the status.");
    }
  };

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      {error && <p className="form-error">{error}</p>}
      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((o) => (
        <div className="admin-order" key={o.id}>
          <div className="admin-order-head">
            <h3>Order #{o.id}</h3>
            <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <p className="muted">
            {new Date(o.created_at).toLocaleDateString()} · {o.email}
          </p>
          <p className="muted">
            {o.delivery_name} · {o.delivery_phone} · {o.delivery_address}
          </p>
          {o.items.map((i, idx) => (
            <div className="admin-order-row" key={idx}>
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>₦{(i.unit_price * i.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div className="admin-order-row total">
            <span>Total</span>
            <span>₦{o.total_amount.toLocaleString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoriesTab() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/categories").then((r) => setCategories(r.data));

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await api.post("/admin/categories", { name });
      setName("");
      setMessage("Category added.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the category.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    setMessage("");
    setError("");
    try {
      await api.delete(`/admin/categories/${id}`);
      setMessage("Category deleted.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the category.");
    }
  };

  return (
    <div>
      <form className="admin-form" onSubmit={add}>
        <h3>Add Category</h3>
        <input placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} />
        {error && <p className="form-error">{error}</p>}
        {message && <p className="form-success">{message}</p>}
        <div className="admin-actions">
          <button type="submit">Add Category</button>
        </div>
      </form>

      <table className="admin-table">
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>
                <button className="small danger" onClick={() => remove(c.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Admin() {
  const [tab, setTab] = useState("Summary");
  const tabs = ["Summary", "Products", "Orders", "Categories"];

  return (
    <section className="admin-page">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={t === tab ? "tab active" : "tab"}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Summary" && <SummaryTab />}
      {tab === "Products" && <ProductsTab />}
      {tab === "Orders" && <OrdersTab />}
      {tab === "Categories" && <CategoriesTab />}
    </section>
  );
}

export default Admin;