const express = require("express");
const Nutriologo = require("../models/Nutriologo");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();

router.use(verificarToken, permitirRoles("administrador", "super_usuario"));

// GET /api/nutriologos
router.get("/", async (req, res) => {
    try {
        const nutriologos = await Nutriologo.find()
            .select("nombre apellido especialidad")
            .sort({ nombre: 1 });
        res.json(nutriologos);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;