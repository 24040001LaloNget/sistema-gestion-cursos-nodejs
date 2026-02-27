const express = require("express");
const pool = require("../database/db");
const { requireAdmin } = require("../middlewares/auth");
const { body, validationResult } = require("express-validator");

const router = express.Router();

// Listar cursos (público)
router.get("/", async (req, res) => {
  const [cursos] = await pool.query("SELECT * FROM cursos ORDER BY id DESC");
  res.json({ ok: true, cursos });
});

// Crear curso (solo admin)
router.post(
  "/",
  requireAdmin,
  body("nombre").trim().isLength({ min: 3 }),
  body("descripcion").trim().isLength({ min: 10 }),
  body("maestro").trim().isLength({ min: 3 }),
  body("materia").trim().isLength({ min: 3 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    const { nombre, descripcion, maestro, materia, aula, horario, cupo, precio } = req.body;

    await pool.query(
      `INSERT INTO cursos (nombre, descripcion, maestro, materia, aula, horario, cupo, precio)
       VALUES (?,?,?,?,?,?,?,?)`,
      [nombre, descripcion, maestro, materia, aula || null, horario || null, Number(cupo || 0), Number(precio || 0)]
    );

    res.json({ ok: true, msg: "Curso registrado correctamente." });
  }
);

module.exports = router;