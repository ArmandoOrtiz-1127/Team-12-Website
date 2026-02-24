const express = require("express");
const router = express.Router();
const pool = require("../db");

// Create product
router.post("/", async (req, res) => {
  const { title, description, price, image_url, seller_id } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO products (title, description, price, image_url, seller_id) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [title, description, price, image_url, seller_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating product");
  }
});

// Get all active products
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE status = 'active'"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Error fetching products");
  }
});

// Seller dashboard
router.get("/seller/:sellerId", async (req, res) => {
  const { sellerId } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE seller_id = $1",
      [sellerId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Error fetching seller products");
  }
});

// Edit product
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, price, image_url } = req.body;

  try {
    const result = await pool.query(
      `UPDATE products
       SET title=$1, description=$2, price=$3, image_url=$4
       WHERE id=$5 RETURNING *`,
      [title, description, price, image_url, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Error updating product");
  }
});

// Delete product
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).send("Error deleting product");
  }
});

// Mark sold
router.patch("/:id/sold", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "UPDATE products SET status='sold' WHERE id=$1 RETURNING *",
      [id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Error marking sold");
  }
});

module.exports = router;