import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Dashboard.css";

function Dashboard() {
  const { user } = useAuth();
  const { totalItems } = useCart();

  const firstName = user?.name?.split(" ")[0] || "Customer";

  return (
    <main className="dashboard-page">
      <div className="dashboard-content">

        <section className="dashboard-welcome">
          <div>
            <p className="dashboard-label">CUSTOMER ACCOUNT</p>

            <h1>Welcome back, {firstName}!</h1>

            <p>
              Your Melon Paints account is ready.
              Find the right colours and products for your next project.
            </p>
          </div>

          <Link to="/products" className="dashboard-shop-btn">
            Start Shopping
          </Link>
        </section>

        <section className="dashboard-account">
          <h2>Account Overview</h2>

          <div className="dashboard-account-details">
            <div>
              <span>Full Name</span>
              <strong>{user?.name || "Not available"}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user?.email || "Not available"}</strong>
            </div>
          </div>
        </section>

        <section className="dashboard-shortcuts">
          <h2>Your Shopping</h2>

          <div className="dashboard-cards">

            <Link to="/products" className="dashboard-card">
              <span className="dashboard-card-icon">🛍️</span>
              <h3>Browse Products</h3>
              <p>Explore paints, painting tools and accessories.</p>
              <span className="dashboard-card-link">Shop Now →</span>
            </Link>

            <Link to="/cart" className="dashboard-card">
              <span className="dashboard-card-icon">🛒</span>
              <h3>My Cart</h3>
              <p>You currently have {totalItems} item(s) in your cart.</p>
              <span className="dashboard-card-link">View Cart →</span>
            </Link>

            <Link to="/orders" className="dashboard-card">
              <span className="dashboard-card-icon">📦</span>
              <h3>My Orders</h3>
              <p>View your purchases and order information.</p>
              <span className="dashboard-card-link">View Orders →</span>
            </Link>

          </div>
        </section>

      </div>
    </main>
  );
}

export default Dashboard;