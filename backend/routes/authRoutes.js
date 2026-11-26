const express = require("express");
const { login, perfil } = require("../controllers/authController");
const { verificarToken } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/login
router.post("/login", login);

// GET /api/auth/perfil (requiere token)
router.get("/perfil", verificarToken, perfil);

module.exports = router;