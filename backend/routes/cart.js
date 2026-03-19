const express = require("express");
const router = express.Router();
const pool = require("../db");

// Add to cart
router.post("/", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3) RETURNING *",
      [user_id, product_id, quantity || 1]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Error adding to cart");
  }
});

// View cart
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT cart_items.id,
             products.title,
             products.price,
             products.image_url,
             cart_items.quantity
      FROM cart_items
      JOIN products ON cart_items.product_id = products.id
      WHERE cart_items.user_id = $1
      `,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Error fetching cart");
  }
});

// Remove from cart
router.delete("/:cartItemId", async (req, res) => {
  const { cartItemId } = req.params;

  try {
    await pool.query(
      "DELETE FROM cart_items WHERE id=$1",
      [cartItemId]
    );

    res.json({ message: "Item removed" });
  } catch (err) {
    res.status(500).send("Error removing item");
  }
});

// Cart total
router.get("/total/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT SUM(products.price * cart_items.quantity) AS total
      FROM cart_items
      JOIN products ON cart_items.product_id = products.id
      WHERE cart_items.user_id=$1
      `,
      [userId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Error calculating total");
  }
});

// Checkout
router.post("/checkout/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    await pool.query(
      "DELETE FROM cart_items WHERE user_id=$1",
      [userId]
    );

    res.json({ message: "Checkout complete" });
  } catch (err) {
    res.status(500).send("Checkout failed");
  }
});

module.exports = router;