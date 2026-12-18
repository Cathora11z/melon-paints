import pool from "../config/db.js";

const fail = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// CREATE ORDER
export const createOrder = async (req, res) => {
  const { delivery, items } = req.body;

  if (
    !delivery?.name?.trim() ||
    !delivery?.phone?.trim() ||
    !delivery?.address?.trim()
  ) {
    return res.status(400).json({
      message: "Delivery details are required",
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty",
    });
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
        `SELECT id, name, price, stock_quantity
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [item.id]
      );

      if (rows.length === 0) {
        throw fail(404, "A product no longer exists");
      }

      const product = rows[0];

      if (Number(product.stock_quantity) < quantity) {
        throw fail(400, `Not enough stock for ${product.name}`);
      }

      total += Number(product.price) * quantity;

      lines.push({
        id: product.id,
        quantity: quantity,
        price: Number(product.price),
      });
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
        `INSERT INTO order_items
          (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [
          result.insertId,
          line.id,
          line.quantity,
          line.price,
        ]
      );

      await conn.query(
        `UPDATE products
         SET stock_quantity = stock_quantity - ?
         WHERE id = ?`,
        [line.quantity, line.id]
      );
    }

    await conn.commit();

    return res.status(201).json({
      id: result.insertId,
      total: total,
    });
  } catch (error) {
    await conn.rollback();

    if (error.status) {
      return res.status(error.status).json({
        message: error.message,
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  } finally {
    conn.release();
  }
};

// GET CUSTOMER ORDERS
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

    if (orders.length === 0) {
      return res.json([]);
    }

    const [items] = await pool.query(
      `SELECT oi.order_id, oi.quantity, oi.unit_price, p.name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id IN (?)`,
      [orders.map((order) => order.id)]
    );

    const formattedOrders = orders.map((order) => {
      return {
        ...order,
        can_cancel: order.status === "Pending",
        items: items.filter(
          (item) => item.order_id === order.id
        ),
      };
    });

    return res.json(formattedOrders);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

// CANCEL CUSTOMER ORDER
export const cancelOrder = async (req, res) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [orders] = await conn.query(
      `SELECT id, user_id, status
       FROM orders
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [req.params.id, req.user.id]
    );

    if (orders.length === 0) {
      throw fail(404, "Order not found");
    }

    const order = orders[0];

    if (order.status !== "Pending") {
      throw fail(
        400,
        "You can only cancel an order that is still Pending"
      );
    }

    const [items] = await conn.query(
      `SELECT product_id, quantity
       FROM order_items
       WHERE order_id = ?`,
      [order.id]
    );

    // Restore product stock
    for (const item of items) {
      await conn.query(
        `UPDATE products
         SET stock_quantity = stock_quantity + ?
         WHERE id = ?`,
        [item.quantity, item.product_id]
      );
    }

    // Change the order status to Cancelled
    await conn.query(
      `UPDATE orders
       SET status = 'Cancelled'
       WHERE id = ? AND user_id = ?`,
      [order.id, req.user.id]
    );

    await conn.commit();

    return res.json({
      message: "Your order has been cancelled successfully",
      orderId: order.id,
      status: "Cancelled",
    });
  } catch (error) {
    await conn.rollback();

    if (error.status) {
      return res.status(error.status).json({
        message: error.message,
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  } finally {
    conn.release();
  }
};