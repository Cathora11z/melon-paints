import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders/my")
      .then((res) => setOrders(res.data))
      .catch(() => setError("Could not load your orders."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="orders-page">
        <h1>My Orders</h1>
        <p>Loading your orders...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="orders-page">
        <h1>My Orders</h1>
        <p className="form-error">{error}</p>
      </section>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="orders-page">
        <h1>My Orders</h1>
        <p>You have not placed any orders yet.</p>
        <Link to="/products" className="orders-link">
          Start Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="orders-page">
      <h1>My Orders</h1>

      {orders.map((order) => (
        <div className="order-card" key={order.id}>
          <div className="order-header">
            <h3>Order #{order.id}</h3>
            <span className="order-status">{order.status}</span>
          </div>

          <p className="order-meta">
            Placed on {new Date(order.created_at).toLocaleDateString()} ·
            Deliver to: {order.delivery_address}
          </p>

          {order.items.map((item, index) => (
            <div className="order-row" key={index}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>₦{(item.unit_price * item.quantity).toLocaleString()}</span>
            </div>
          ))}

          <div className="order-total">
            <span>Total</span>
            <span>₦{order.total_amount.toLocaleString()}</span>
          </div>
        </div>
      ))}
    </section>
  );
}

export default Orders;