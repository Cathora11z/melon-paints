import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const { items, updateQuantity, removeFromCart, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <section className="cart-page">
        <h1>Your Cart</h1>
        <p className="cart-empty">Your cart is empty.</p>
        <Link to="/products" className="cart-button">
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <h1>Your Cart</h1>

      <div className="cart-list">
        {items.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.image} alt={item.name} />

            <div className="cart-item-details">
              <h3>{item.name}</h3>
              <p>₦{item.price.toLocaleString()}</p>
            </div>

            <div className="cart-quantity">
              <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                −
              </button>
              <span>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                +
              </button>
            </div>

            <p className="cart-line-total">
              ₦{(item.price * item.quantity).toLocaleString()}
            </p>

            <button
              className="cart-remove"
              onClick={() => removeFromCart(item.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h2>Total: ₦{totalPrice.toLocaleString()}</h2>
        <Link to="/checkout" className="cart-button">
          Proceed to Checkout
        </Link>
      </div>
    </section>
  );
}

export default Cart;