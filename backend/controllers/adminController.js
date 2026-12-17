import pool from "../config/db.js";

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const serverError = (res, err) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
};

export const getSummary = async (req, res) => {
  try {
    const [[o]] = await pool.query(
      `SELECT COUNT(*) AS totalOrders,
              COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total_amount END), 0) AS totalSales,
              COALESCE(SUM(status = 'Pending'), 0) AS pendingOrders
       FROM orders`
    );
    const [[p]] = await pool.query(
      `SELECT COUNT(*) AS totalProducts,
              COALESCE(SUM(stock_quantity < 10), 0) AS lowStock
       FROM products`
    );
    res.json({
      totalOrders: Number(o.totalOrders),
      pendingOrders: Number(o.pendingOrders),
      totalSales: Number(o.totalSales),
      totalProducts: Number(p.totalProducts),
      lowStock: Number(p.lowStock),
    });
  } catch (err) {
    serverError(res, err);
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.delivery_name, o.delivery_phone,
              o.delivery_address, o.created_at, u.email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC, o.id DESC`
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
    serverError(res, err);
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const [result] = await pool.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json({ message: "Status updated" });
  } catch (err) {
    serverError(res, err);
  }
};

const readProduct = (body) => {
  const name = body.name?.trim();
  const price = Number(body.price);
  const stock =
    body.stock_quantity === "" || body.stock_quantity == null
      ? 0
      : Number(body.stock_quantity);
  const categoryId = Number(body.category_id);

  if (!name) return { error: "Product name is required" };
  if (body.price === "" || !(price >= 0)) return { error: "Enter a valid price" };
  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "Stock must be a whole number" };
  }
  if (!Number.isInteger(categoryId) || categoryId < 1) {
    return { error: "Choose a category" };
  }
  return {
    name,
    price,
    stock,
    categoryId,
    description: body.description?.trim() || "",
  };
};

export const createProduct = async (req, res) => {
  const data = readProduct(req.body);
  if (data.error) return res.status(400).json({ message: data.error });

  try {
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await pool.query(
      `INSERT INTO products
        (category_id, name, description, price, stock_quantity, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.categoryId, data.name, data.description, data.price, data.stock, image]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Category does not exist" });
    }
    serverError(res, err);
  }
};

export const updateProduct = async (req, res) => {
  const data = readProduct(req.body);
  if (data.error) return res.status(400).json({ message: data.error });

  try {
    const [rows] = await pool.query(
      "SELECT image_url FROM products WHERE id = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : rows[0].image_url;

    await pool.query(
      `UPDATE products
       SET category_id = ?, name = ?, description = ?, price = ?,
           stock_quantity = ?, image_url = ?
       WHERE id = ?`,
      [
        data.categoryId,
        data.name,
        data.description,
        data.price,
        data.stock,
        image,
        req.params.id,
      ]
    );
    res.json({ message: "Product updated" });
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Category does not exist" });
    }
    serverError(res, err);
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message:
          "This product is in existing orders, so it can't be deleted. Set its stock to 0 instead.",
      });
    }
    serverError(res, err);
  }
};

export const createCategory = async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: "Category name is required" });

  try {
    const [result] = await pool.query(
      "INSERT INTO categories (name) VALUES (?)",
      [name]
    );
    res.status(201).json({ id: result.insertId, name });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "That category already exists" });
    }
    serverError(res, err);
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM categories WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.json({ message: "Category deleted" });
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res
        .status(409)
        .json({ message: "This category still has products in it" });
    }
    serverError(res, err);
  }
};