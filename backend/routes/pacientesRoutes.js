const express = require("express");
const argon2 = require("argon2");
const Paciente = require("../models/Paciente");
const Nutriologo = require("../models/Nutriologo");
const Usuario = require("../models/Usuario");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();
const ADMIN = ["administrador", "super_usuario"];
const CAMPOS = ["nombre", "apellido", "correo", "edad", "sexo", "telefono"];
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POPULATE = "nombre apellido especialidad";

router.use(verificarToken);

// Toma solo los campos permitidos y los limpia
function limpiar(body) {
    const datos = {};
    for (const c of CAMPOS) {
        if (body[c] === undefined) continue;
        datos[c] = typeof body[c] === "string" ? body[c].trim() : body[c];
    }
    if (datos.correo) datos.correo = datos.correo.toLowerCase();
    if (datos.edad !== undefined && datos.edad !== "") datos.edad = Number(datos.edad);
    return datos;
}

// Devuelve lista de errores. completo = true exige los campos obligatorios
function validar(datos, completo) {
    const errores = [];
    for (const c of ["nombre", "apellido", "correo", "edad"]) {
        if (completo && (datos[c] === undefined || datos[c] === "")) {
            errores.push(`El campo ${c} es obligatorio`);
        }
    }
    if (datos.nombre === "" || datos.apellido === "") {
        errores.push("Nombre y apellido no pueden estar vacíos");
    }
    if (datos.correo !== undefined && !REGEX_CORREO.test(datos.correo)) {
        errores.push("El correo no tiene un formato válido");
    }
    if (datos.edad !== undefined &&
        (!Number.isInteger(datos.edad) || datos.edad < 18 || datos.edad > 65)) {
        errores.push("La edad debe ser un número entero entre 18 y 65");
    }
    if (datos.sexo && !["Masculino", "Femenino"].includes(datos.sexo)) {
        errores.push("El sexo debe ser Masculino o Femenino");
    }
    return errores;
}

function responderError(res, error) {
    if (error.code === 11000) {
        return res.status(409).json({ mensaje: "Ya existe un paciente con ese correo" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ mensaje: error.message });
    }
    return res.status(500).json({ mensaje: error.message });
}

// GET /api/pacientes
router.get("/", permitirRoles(...ADMIN, "nutriologo"), async (req, res) => {
    try {
        const filtro = req.usuario.rol === "nutriologo"
            ? { nutriologo: req.usuario.nutriologo }
            : {};
        const pacientes = await Paciente.find(filtro).populate("nutriologo", POPULATE);
        res.json(pacientes);
    } catch (error) {
        responderError(res, error);
    }
});

// GET /api/pacientes/mis-datos (paciente: su información)
router.get("/mis-datos", permitirRoles("paciente"), async (req, res) => {
    try {
        const paciente = await Paciente.findById(req.usuario.paciente)
            .populate("nutriologo", POPULATE);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        res.json(paciente);
    } catch (error) {
        responderError(res, error);
    }
});

// PATCH /api/pacientes/mis-datos (paciente: solo su teléfono)
router.patch("/mis-datos", permitirRoles("paciente"), async (req, res) => {
    try {
        const telefono = String(req.body.telefono || "").trim();
        if (!/^\d{10}$/.test(telefono)) {
            return res.status(400).json({ mensaje: "El teléfono debe tener 10 dígitos" });
        }
        const paciente = await Paciente.findByIdAndUpdate(
            req.usuario.paciente,
            { telefono },
            { returnDocument: "after", runValidators: true }
        ).populate("nutriologo", POPULATE);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        res.json(paciente);
    } catch (error) {
        responderError(res, error);
    }
});

// POST /api/pacientes/mis-datos/password (paciente: cambiar su contraseña)
router.post("/mis-datos/password", permitirRoles("paciente"), async (req, res) => {
    try {
        const { actual, nueva } = req.body;
        if (!actual || !nueva) {
            return res.status(400).json({ mensaje: "Debes escribir la contraseña actual y la nueva" });
        }
        if (String(nueva).length < 8) {
            return res.status(400).json({ mensaje: "La nueva contraseña debe tener al menos 8 caracteres" });
        }
        const cuenta = await Usuario.findById(req.usuario.id);
        if (!cuenta || !(await argon2.verify(cuenta.passwordHash, actual))) {
            return res.status(400).json({ mensaje: "La contraseña actual es incorrecta" });
        }
        cuenta.passwordHash = await argon2.hash(nueva);
        await cuenta.save();
        res.json({ mensaje: "Contraseña actualizada correctamente" });
    } catch (error) {
        responderError(res, error);
    }
});

// GET /api/pacientes/:id
router.get("/:id", permitirRoles(...ADMIN, "nutriologo"), async (req, res) => {
    try {
        const paciente = await Paciente.findById(req.params.id).populate("nutriologo", POPULATE);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        const esDeOtro =
            req.usuario.rol === "nutriologo" &&
            (!paciente.nutriologo ||
                String(paciente.nutriologo._id) !== String(req.usuario.nutriologo));
        if (esDeOtro) {
            return res.status(403).json({ mensaje: "No tienes permiso para ver este paciente" });
        }
        res.json(paciente);
    } catch (error) {
        responderError(res, error);
    }
});

// POST /api/pacientes (administrador y nutriólogo)
router.post("/", permitirRoles(...ADMIN, "nutriologo"), async (req, res) => {
    try {
        const datos = limpiar(req.body);
        const errores = validar(datos, true);

        if (req.usuario.rol === "nutriologo") {
            datos.nutriologo = req.usuario.nutriologo; // siempre el suyo
        } else {
            if (!req.body.nutriologo) errores.push("Debes asignar un nutriólogo");
            else if (!(await Nutriologo.exists({ _id: req.body.nutriologo }))) {
                errores.push("El nutriólogo indicado no existe");
            }
            datos.nutriologo = req.body.nutriologo;
        }

        if (errores.length > 0) {
            return res.status(400).json({ mensaje: errores.join(". ") });
        }

        const paciente = await Paciente.create(datos);
        await paciente.populate("nutriologo", POPULATE);
        res.status(201).json(paciente);
    } catch (error) {
        responderError(res, error);
    }
});

// PUT y PATCH /api/pacientes/:id (administrador y nutriólogo dueño)
async function actualizar(req, res) {
    try {
        const paciente = await Paciente.findById(req.params.id);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }

        if (req.usuario.rol === "nutriologo" &&
            String(paciente.nutriologo) !== String(req.usuario.nutriologo)) {
            return res.status(403).json({ mensaje: "Este paciente no está asignado a ti" });
        }

        const datos = limpiar(req.body);
        const errores = validar(datos, false);

        // Solo el administrador puede reasignar el nutriólogo
        if (ADMIN.includes(req.usuario.rol) && req.body.nutriologo) {
            if (!(await Nutriologo.exists({ _id: req.body.nutriologo }))) {
                errores.push("El nutriólogo indicado no existe");
            } else {
                datos.nutriologo = req.body.nutriologo;
            }
        }

        if (errores.length > 0) {
            return res.status(400).json({ mensaje: errores.join(". ") });
        }

        paciente.set(datos);
        await paciente.save();
        await paciente.populate("nutriologo", POPULATE);
        res.json(paciente);
    } catch (error) {
        responderError(res, error);
    }
}

router.put("/:id", permitirRoles(...ADMIN, "nutriologo"), actualizar);
router.patch("/:id", permitirRoles(...ADMIN, "nutriologo"), actualizar);

// DELETE /api/pacientes/:id (solo administrador)
router.delete("/:id", permitirRoles(...ADMIN), async (req, res) => {
    try {
        const paciente = await Paciente.findByIdAndDelete(req.params.id);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        res.json({ mensaje: "Paciente eliminado correctamente" });
    } catch (error) {
        responderError(res, error);
    }
});

module.exports = router;