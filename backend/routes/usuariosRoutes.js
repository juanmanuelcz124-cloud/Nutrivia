const express = require("express");
const argon2 = require("argon2");
const Usuario = require("../models/Usuario");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();
const ADMIN = ["administrador", "super_usuario"];
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Todas las rutas requieren sesión y rol de administrador
router.use(verificarToken, permitirRoles(...ADMIN));

function sinHash(cuenta) {
    const datos = cuenta.toObject();
    delete datos.passwordHash;
    return datos;
}

// GET /api/usuarios (sin mostrar el hash de la contraseña)
router.get("/", async (req, res) => {
    try {
        const usuarios = await Usuario.find().select("-passwordHash").sort({ createdAt: 1 });
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

// POST /api/usuarios -> crear un usuario (por ejemplo, otro administrador)
router.post("/", async (req, res) => {
    try {
        const { usuario, password, rol, correo, nutriologo, paciente } = req.body;

        if (!usuario || !password || !rol) {
            return res.status(400).json({ mensaje: "Usuario, contraseña y rol son obligatorios" });
        }
        if (rol === "super_usuario" && req.usuario.rol !== "super_usuario") {
            return res.status(403).json({ mensaje: "Solo el super usuario puede crear otro super usuario" });
        }

        const nuevo = await Usuario.create({
            usuario,
            correo,
            passwordHash: await argon2.hash(password),
            rol,
            nutriologo,
            paciente,
            creadoPor: req.usuario.id
        });

        res.status(201).json(sinHash(nuevo));
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
});

// PATCH /api/usuarios/:id -> editar correo, contraseña o estado
router.patch("/:id", async (req, res) => {
    try {
        const cuenta = await Usuario.findById(req.params.id);
        if (!cuenta) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        if (cuenta.rol === "super_usuario" && req.usuario.rol !== "super_usuario") {
            return res.status(403).json({ mensaje: "Solo el super usuario puede modificar a otro super usuario" });
        }

        const { correo, password, activo } = req.body;

        if (activo !== undefined) {
            if (String(cuenta._id) === String(req.usuario.id) && activo === false) {
                return res.status(400).json({ mensaje: "No puedes desactivar tu propia cuenta" });
            }
            cuenta.activo = Boolean(activo);
        }

        if (correo !== undefined) {
            const limpio = String(correo).trim().toLowerCase();
            if (limpio && !REGEX_CORREO.test(limpio)) {
                return res.status(400).json({ mensaje: "El correo no tiene un formato válido" });
            }
            cuenta.correo = limpio || undefined;
        }

        if (password) {
            if (String(password).length < 8) {
                return res.status(400).json({ mensaje: "La contraseña debe tener al menos 8 caracteres" });
            }
            cuenta.passwordHash = await argon2.hash(password);
        }

        await cuenta.save();
        res.json(sinHash(cuenta));
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: "Ya existe un usuario con ese nombre o correo" });
        }
        res.status(400).json({ mensaje: error.message });
    }
});

// DELETE /api/usuarios/:id
router.delete("/:id", async (req, res) => {
    try {
        const cuenta = await Usuario.findById(req.params.id);
        if (!cuenta) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }
        if (String(cuenta._id) === String(req.usuario.id)) {
            return res.status(400).json({ mensaje: "No puedes eliminar tu propia cuenta" });
        }
        if (cuenta.rol === "super_usuario" && req.usuario.rol !== "super_usuario") {
            return res.status(403).json({ mensaje: "Solo el super usuario puede eliminar a otro super usuario" });
        }
        await cuenta.deleteOne();
        res.json({ mensaje: "Usuario eliminado correctamente" });
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
});

module.exports = router;