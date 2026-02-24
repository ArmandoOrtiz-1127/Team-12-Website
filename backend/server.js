const express = require("express");
const cors = require("cors");
const pool = require("./db");
const app = express();

app.use(cors());
app.use(express.json());

//Test route
app.get("/", (req, res)=>{
    res.send("Eagl'd backend running ");
});

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database connection failed");
  }
});

app.post("/products", async (req, res) => {
  const { title, description, price, image_url, seller_id } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO products (title, description, price, image_url, seller_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [title, description, price, image_url, seller_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating product");
  }
});

app.get("/products", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE status = 'active'"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching products");
  }
});

app.post("/cart", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *",
      [user_id, product_id, quantity || 1]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding to cart");
  }
});

app.get("/cart/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT 
        cart_items.id,
        products.title,
        products.description,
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
    console.error(err);
    res.status(500).send("Error fetching cart");
  }
});

app.delete("/cart/:cartItemId", async (req, res) => {
  const { cartItemId } = req.params;

  try {
    await pool.query(
      "DELETE FROM cart_items WHERE id = $1",
      [cartItemId]
    );

    res.json({ message: "Item removed from cart" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error removing item");
  }
});

app.get("/cart-total/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT SUM(products.price * cart_items.quantity) AS total
      FROM cart_items
      JOIN products ON cart_items.product_id = products.id
      WHERE cart_items.user_id = $1
      `,
      [userId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error calculating total");
  }
});

app.get("/seller/:sellerId/products", async (req, res) => {
  const { sellerId } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE seller_id = $1",
      [sellerId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching seller products");
  }
});

app.put("/products/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, price, image_url } = req.body;

  try {
    const result = await pool.query(
      `
      UPDATE products
      SET title = $1,
          description = $2,
          price = $3,
          image_url = $4
      WHERE id = $5
      RETURNING *
      `,
      [title, description, price, image_url, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating product");
  }
});

app.delete("/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting product");
  }
});

app.patch("/products/:id/sold", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "UPDATE products SET status = 'sold' WHERE id = $1 RETURNING *",
      [id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error marking as sold");
  }
});

app.post("/checkout/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    await pool.query(
      "DELETE FROM cart_items WHERE user_id = $1",
      [userId]
    );

    res.json({ message: "Checkout complete" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Checkout failed");
  }
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});