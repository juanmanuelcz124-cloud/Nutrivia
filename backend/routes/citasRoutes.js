const express = require("express");
const Consulta = require("../models/Consulta");
const Paciente = require("../models/Paciente");
const Nutriologo = require("../models/Nutriologo");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();
const ADMIN = ["administrador", "super_usuario"];
const ESTATUS = ["por_confirmar", "confirmada", "reservada", "completada", "cancelada"];
const DURACION_MIN = 30;

router.use(verificarToken);

function responderError(res, error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ mensaje: error.message });
    }
    return res.status(500).json({ mensaje: error.message });
}

// ¿El nutriólogo ya tiene una cita que se empalma con esa fecha?
function hayEmpalme(nutriologo, fecha, ignorarId) {
    const inicio = new Date(fecha.getTime() - DURACION_MIN * 60000);
    const fin = new Date(fecha.getTime() + DURACION_MIN * 60000);
    const filtro = {
        nutriologo,
        estatus: { $ne: "cancelada" },
        fechaHora: { $gt: inicio, $lt: fin }
    };
    if (ignorarId) filtro._id = { $ne: ignorarId };
    return Consulta.exists(filtro);
}

const POBLAR = [
    { path: "paciente", select: "nombre apellido" },
    { path: "nutriologo", select: "nombre apellido" }
];

// GET /api/citas
router.get("/", async (req, res) => {
    try {
        let filtro;
        if (ADMIN.includes(req.usuario.rol)) {
            filtro = {};
        } else if (req.usuario.rol === "nutriologo") {
            filtro = { nutriologo: req.usuario.nutriologo };
        } else if (req.usuario.rol === "paciente") {
            filtro = { paciente: req.usuario.paciente };
        } else {
            return res.status(403).json({ mensaje: "No tienes permiso para ver las citas" });
        }
        const citas = await Consulta.find(filtro).sort({ fechaHora: 1 }).populate(POBLAR);
        res.json(citas);
    } catch (error) {
        responderError(res, error);
    }
});

// POST /api/citas (administrador y nutriólogo)
router.post("/", permitirRoles(...ADMIN, "nutriologo"), async (req, res) => {
    try {
        const { paciente: pacienteId, fechaHora, motivo } = req.body;
        const fecha = new Date(fechaHora);
        const errores = [];

        if (!pacienteId) errores.push("Debes seleccionar un paciente");
        if (!fechaHora || isNaN(fecha)) errores.push("La fecha y hora no son válidas");
        else if (fecha < new Date()) errores.push("La cita debe ser en una fecha futura");
        if (errores.length > 0) {
            return res.status(400).json({ mensaje: errores.join(". ") });
        }

        const paciente = await Paciente.findById(pacienteId);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        if (req.usuario.rol === "nutriologo" &&
            String(paciente.nutriologo) !== String(req.usuario.nutriologo)) {
            return res.status(403).json({ mensaje: "Este paciente no está asignado a ti" });
        }
        if (await hayEmpalme(paciente.nutriologo, fecha)) {
            return res.status(409).json({ mensaje: "El nutriólogo ya tiene una cita en ese horario" });
        }

        const cita = await Consulta.create({
            paciente: paciente._id,
            nutriologo: paciente.nutriologo,
            fechaHora: fecha,
            motivo: typeof motivo === "string" ? motivo.trim() : undefined
        });
        await cita.populate(POBLAR);
        res.status(201).json(cita);
    } catch (error) {
        responderError(res, error);
    }
});

// PUT y PATCH /api/citas/:id (administrador y nutriólogo dueño)
async function actualizar(req, res) {
    try {
        const cita = await Consulta.findById(req.params.id);
        if (!cita) {
            return res.status(404).json({ mensaje: "Cita no encontrada" });
        }
        if (req.usuario.rol === "nutriologo" &&
            String(cita.nutriologo) !== String(req.usuario.nutriologo)) {
            return res.status(403).json({ mensaje: "Esta cita no es de tus pacientes" });
        }

        const { fechaHora, motivo, estatus, observaciones } = req.body;
        const errores = [];

        if (estatus !== undefined && !ESTATUS.includes(estatus)) {
            errores.push("El estatus no es válido");
        }
        let fecha = cita.fechaHora;
        if (fechaHora !== undefined) {
            fecha = new Date(fechaHora);
            if (isNaN(fecha)) errores.push("La fecha y hora no son válidas");
        }
        if (errores.length > 0) {
            return res.status(400).json({ mensaje: errores.join(". ") });
        }

        const estatusFinal = estatus !== undefined ? estatus : cita.estatus;
        if (estatusFinal !== "cancelada" && fechaHora !== undefined &&
            await hayEmpalme(cita.nutriologo, fecha, cita._id)) {
            return res.status(409).json({ mensaje: "El nutriólogo ya tiene una cita en ese horario" });
        }

        cita.fechaHora = fecha;
        if (motivo !== undefined) cita.motivo = String(motivo).trim();
        if (observaciones !== undefined) cita.observaciones = String(observaciones).trim();
        if (estatus !== undefined) cita.estatus = estatus;

        await cita.save();
        await cita.populate(POBLAR);
        res.json(cita);
    } catch (error) {
        responderError(res, error);
    }
}

router.put("/:id", permitirRoles(...ADMIN, "nutriologo"), actualizar);
router.patch("/:id", permitirRoles(...ADMIN, "nutriologo"), actualizar);

module.exports = router;