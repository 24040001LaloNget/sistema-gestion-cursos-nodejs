const express = require("express");
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");
const pool = require("../database/db");

const router = express.Router();

// Registrar usuario normal (no admin)
router.post(
  "/register",
  body("nombre")
    .trim()
    .notEmpty().withMessage("El nombre es obligatorio.")
    .isLength({ min: 3 }).withMessage("El nombre debe tener mínimo 3 caracteres."),
  body("correo")
    .trim()
    .notEmpty().withMessage("El correo es obligatorio.")
    .isEmail().withMessage("Correo inválido."),
  body("password")
    .notEmpty().withMessage("La contraseña es obligatoria.")
    .isLength({ min: 5 }).withMessage("La contraseña debe tener mínimo 5 caracteres."),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ ok: false, msg: errors.array()[0].msg, errors: errors.array() });
    }

    const { nombre, correo, password } = req.body;

    const [exists] = await pool.query("SELECT id FROM usuarios WHERE correo = ?", [correo]);
    if (exists.length) return res.status(409).json({ ok: false, msg: "Correo ya registrado." });

    const password_hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?,?,?, 'user')",
      [nombre, correo, password_hash]
    );

    return res.json({ ok: true, msg: "Usuario creado. Ahora inicia sesión." });
  }
);

// Login (admin o user)
router.post("/login", async (req, res) => {
  const { correo, password } = req.body;

  const [rows] = await pool.query("SELECT * FROM usuarios WHERE correo = ?", [correo]);
  if (!rows.length) return res.status(401).json({ ok: false, msg: "Credenciales inválidas." });

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return res.status(401).json({ ok: false, msg: "Credenciales inválidas." });

  req.session.user = { id: user.id, nombre: user.nombre, correo: user.correo, rol: user.rol };

  res.json({ ok: true, rol: user.rol, redirect: user.rol === "admin" ? "/dashboard" : "/" });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

module.exports = router;