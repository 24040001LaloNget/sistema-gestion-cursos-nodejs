const express = require("express");
const path = require("path");
const pool = require("../database/db");
const { requireAdmin } = require("../middlewares/auth");
const router = express.Router();

router.get("/", async (req, res) => {
  const [cursos] = await pool.query("SELECT * FROM cursos ORDER BY id DESC LIMIT 12");
  // Render simple: inyectamos JSON al index (sin motor de plantillas)
  res.sendFile(path.join(__dirname, "../views/index.html"));
});

router.get("/login", (req, res) => res.sendFile(path.join(__dirname, "../views/login.html")));
router.get("/register", (req, res) => res.sendFile(path.join(__dirname, "../views/register.html")));

router.get("/dashboard", requireAdmin, (req, res) =>
  res.sendFile(path.join(__dirname, "../views/dashboard.html"))
);

module.exports = router;