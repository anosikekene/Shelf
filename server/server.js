require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const mediaRoutes = require("./routes/mediaRoutes");
const userRoutes = require("./routes/userRoutes");
const withType = (type) => (req, res, next) => { req.mediaType = type; next(); };

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is working");
});

app.use("/book", withType("book"), mediaRoutes);
app.use("/movie", withType("movie"), mediaRoutes);
app.use("/game", withType("game"), mediaRoutes);
app.use("", userRoutes);

app.use((err, req, res, next) => {ß
  res.status(500).json({ error: "Server error" });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected!"))
  .catch((err) => console.error("MongoDB connection error!:", err));


app.listen(3000, () => {
  console.log("Server is running on localhost3000");
});
