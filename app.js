const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/knowledge", require("./routes/knowledgeRoutes"));
app.use("/api/medications", require("./routes/medicationRoutes"));
app.use("/api/vaccines", require("./routes/vaccineRoutes"));
app.use("/api/wellness", require("./routes/wellnessRoutes"));

// Health check route (optional but clean)
app.get("/", (req, res) => {
  res.json({ message: "Ayubiotics backend is running 🚀" });
});

module.exports = app;