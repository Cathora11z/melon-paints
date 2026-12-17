import pool from "../config/db.js";

const fail = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

export const createOrder = async (req, res) => {
  const { delivery, items } = req.body;

  if (
    !delivery?.name?.trim() ||
    !delivery?.phone?.trim() ||
    !delivery?.address?.trim()
  ) {
    return res.status(400).json({ message: "Delivery details are required" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw fail(400, "Invalid quantity");
      }

      const [rows] = await conn.query(
        "SELECT id, name, price, stock_quantity FROM products WHERE id = ? FOR UPDATE",
        [item.id]
      );
      if (rows.length === 0) throw fail(404, "A product no longer exists");

      const product = rows[0];
      if (product.stock_quantity < quantity) {
        throw fail(400, `Not enough stock for ${product.name}`);
      }

      total += Number(product.price) * quantity;
      lines.push({ id: product.id, quantity, price: Number(product.price) });
    }

    const [result] = await conn.query(
      `INSERT INTO orders
        (user_id, total_amount, delivery_name, delivery_phone, delivery_address)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        total,
        delivery.name.trim(),
        delivery.phone.trim(),
        delivery.address.trim(),
      ]
    );

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [result.insertId, line.id, line.quantity, line.price]
      );
      await conn.query(
        "UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?",
        [line.quantity, line.id]
      );
    }

    await conn.commit();
    res.status(201).json({ id: result.insertId, total });
  } catch (err) {
    await conn.rollback();
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    conn.release();
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, total_amount, status, delivery_name, delivery_phone,
              delivery_address, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    if (orders.length === 0) return res.json([]);

    const [items] = await pool.query(
      `SELECT oi.order_id, oi.quantity, oi.unit_price, p.name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id IN (?)`,
      [orders.map((o) => o.id)]
    );

    res.json(
      orders.map((o) => ({
        ...o,
        items: items.filter((i) => i.order_id === o.id),
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};