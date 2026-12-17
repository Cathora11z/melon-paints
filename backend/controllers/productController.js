import pool from "../config/db.js";

export const getProducts = async (req, res) => {
  try {
    const { search = "", category = "" } = req.query;

    let sql = `
      SELECT p.id, p.name, p.description, p.price, p.stock_quantity,
             p.image_url, c.name AS category
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1 = 1`;
    const params = [];

    if (search) {
      sql += " AND p.name LIKE ?";
      params.push(`%${search}%`);
    }
    if (category) {
      sql += " AND c.name = ?";
      params.push(category);
    }

    sql += " ORDER BY p.id";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProductById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.name, p.description, p.price, p.stock_quantity,
              p.image_url, c.name AS category
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};