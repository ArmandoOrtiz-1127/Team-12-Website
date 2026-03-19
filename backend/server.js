const express = require("express");
const cors = require("cors");

const productsRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/products", productsRoutes);
app.use("/cart", cartRoutes);

app.get("/", (req, res) => {
  res.send("Eagl'd backend running");
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});