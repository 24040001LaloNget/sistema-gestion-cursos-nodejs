const bcrypt = require("bcryptjs");
const pool = require("./database/db");

(async () => {
  const nombre = "Administrador";
  const correo = "admin@cursos.com";
  const password = "12345";

  const [exists] = await pool.query("SELECT id FROM usuarios WHERE correo = ?", [correo]);
  if (exists.length) {
    console.log("Admin ya existe.");
    process.exit(0);
  }

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?,?,?, 'admin')",
    [nombre, correo, hash]
  );

  console.log("Admin creado correctamente (password encriptada).");
  process.exit(0);
})();