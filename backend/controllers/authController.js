const argon2 = require("argon2");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");

async function login(req, res) {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({ mensaje: "Usuario y contraseña son obligatorios" });
        }

        const usuarioEncontrado = await Usuario.findOne({ usuario });

        if (!usuarioEncontrado || !usuarioEncontrado.activo) {
            return res.status(401).json({ mensaje: "Credenciales incorrectas" });
        }

        const passwordValido = await argon2.verify(usuarioEncontrado.passwordHash, password);

        if (!passwordValido) {
            return res.status(401).json({ mensaje: "Credenciales incorrectas" });
        }

        // Registrar el último acceso
        await Usuario.updateOne(
            { _id: usuarioEncontrado._id },
            { $set: { ultimoAcceso: new Date() } }
        );

        // Crear el token con los datos que se necesitan para validar permisos
        const token = jwt.sign(
            {
                id: usuarioEncontrado._id,
                usuario: usuarioEncontrado.usuario,
                rol: usuarioEncontrado.rol,
                nutriologo: usuarioEncontrado.nutriologo || null,
                paciente: usuarioEncontrado.paciente || null
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            mensaje: "Inicio de sesión correcto",
            token,
            usuario: {
                id: usuarioEncontrado._id,
                usuario: usuarioEncontrado.usuario,
                rol: usuarioEncontrado.rol
            }
        });

    } catch (error) {
        res.status(500).json({ mensaje: "Error en el servidor" });
    }
}

// Devuelve los datos del usuario que viene en el token
function perfil(req, res) {
    res.json({ usuario: req.usuario });
}

module.exports = { login, perfil };