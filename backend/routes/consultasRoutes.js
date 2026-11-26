const express = require("express");
const mongoose = require("mongoose");
const ConsultaNutricional = require("../models/ConsultaNutricional");
const Paciente = require("../models/Paciente");
const Nutriologo = require("../models/Nutriologo");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();
const ADMIN = ["administrador", "super_usuario"];
const POPULAR = [
    { path: "paciente", select: "nombre apellido" },
    { path: "nutriologo", select: "nombre apellido especialidad" }
];

router.use(verificarToken);

function responderError(res, error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ mensaje: error.message });
    }
    return res.status(500).json({ mensaje: error.message });
}

function vacio(v) {
    return v === undefined || v === null || v === "";
}

// Valida y arma el subdocumento de la evaluación antropométrica
function construirEvaluacion(ev, fecha) {
    const errores = [];
    if (!ev || typeof ev !== "object") {
        return { datos: null, errores: ["Las mediciones antropométricas son obligatorias"] };
    }

    const peso = Number(ev.pesoKg);
    if (vacio(ev.pesoKg) || !(peso >= 20 && peso <= 500)) {
        errores.push("El peso debe estar entre 20 y 500 kg");
    }

    const unidad = ev.unidadEstatura;
    const estatura = Number(ev.estatura);
    if (!["cm", "m"].includes(unidad)) {
        errores.push("La unidad de la estatura debe ser cm o m");
    } else if (vacio(ev.estatura) ||
        (unidad === "cm" && !(estatura >= 50 && estatura <= 250)) ||
        (unidad === "m" && !(estatura >= 0.5 && estatura <= 2.5))) {
        errores.push(unidad === "cm"
            ? "La estatura debe estar entre 50 y 250 cm"
            : "La estatura debe estar entre 0.5 y 2.5 m");
    }

    const datos = { fechaMedicion: fecha, pesoKg: peso, estatura, unidadEstatura: unidad };

    const opcionales = [
        ["cinturaCm", "La cintura", 30, 250],
        ["caderaCm", "La cadera", 30, 250],
        ["grasaCorporalPct", "El porcentaje de grasa", 1, 80]
    ];
    for (const [campo, nombre, min, max] of opcionales) {
        if (vacio(ev[campo])) continue;
        const valor = Number(ev[campo]);
        if (!(valor >= min && valor <= max)) {
            errores.push(`${nombre} debe estar entre ${min} y ${max}`);
        } else {
            datos[campo] = valor;
        }
    }
    return { datos, errores };
}

// ¿Este usuario puede ver la información de ese paciente?
async function puedeVerPaciente(req, pacienteId) {
    const { rol } = req.usuario;
    if (ADMIN.includes(rol)) return true;
    if (rol === "nutriologo") {
        return Boolean(await Paciente.exists({ _id: pacienteId, nutriologo: req.usuario.nutriologo }));
    }
    if (rol === "paciente") {
        return String(req.usuario.paciente) === String(pacienteId);
    }
    return false;
}

// POST /api/consultas (solo nutriólogo, para sus pacientes)
router.post("/", permitirRoles("nutriologo"), async (req, res) => {
    try {
        const { paciente: pacienteId, fechaConsulta, motivo, observaciones, evaluacion } = req.body;
        const errores = [];

        if (!pacienteId || !mongoose.isValidObjectId(pacienteId)) {
            errores.push("Debes seleccionar un paciente válido");
        }
        const fecha = new Date(fechaConsulta);
        if (vacio(fechaConsulta) || isNaN(fecha)) {
            errores.push("La fecha de la consulta no es válida");
        } else if (fecha > new Date(Date.now() + 5 * 60000)) {
            errores.push("La fecha de la consulta no puede ser futura");
        }
        if (!motivo || !String(motivo).trim()) {
            errores.push("El motivo es obligatorio");
        }
        const medicion = construirEvaluacion(evaluacion, fecha);
        errores.push(...medicion.errores);

        if (errores.length > 0) {
            return res.status(400).json({ mensaje: errores.join(". ") });
        }

        const paciente = await Paciente.findById(pacienteId);
        if (!paciente) {
            return res.status(404).json({ mensaje: "Paciente no encontrado" });
        }
        if (!(await Nutriologo.exists({ _id: req.usuario.nutriologo }))) {
            return res.status(404).json({ mensaje: "El nutriólogo no existe" });
        }
        if (String(paciente.nutriologo) !== String(req.usuario.nutriologo)) {
            return res.status(403).json({ mensaje: "Este paciente no está asignado a ti" });
        }

        const consulta = await ConsultaNutricional.create({
            paciente: paciente._id,
            nutriologo: req.usuario.nutriologo,
            fechaConsulta: fecha,
            motivo: String(motivo).trim(),
            observaciones: observaciones ? String(observaciones).trim() : undefined,
            evaluaciones: [medicion.datos]
        });
        await consulta.populate(POPULAR);
        res.status(201).json(consulta);
    } catch (error) {
        responderError(res, error);
    }
});

// GET /api/consultas -> historial según el rol (opcional: ?paciente=ID)
router.get("/", async (req, res) => {
    try {
        const { rol } = req.usuario;
        let filtro;

        if (rol === "paciente") {
            filtro = { paciente: req.usuario.paciente };
        } else if (rol === "nutriologo") {
            const ids = await Paciente.find({ nutriologo: req.usuario.nutriologo }).distinct("_id");
            filtro = { paciente: { $in: ids } };
        } else if (ADMIN.includes(rol)) {
            filtro = {};
        } else {
            return res.status(403).json({ mensaje: "No tienes permiso para ver las consultas" });
        }

        const { paciente } = req.query;
        if (paciente && rol !== "paciente") {
            if (!mongoose.isValidObjectId(paciente)) {
                return res.status(400).json({ mensaje: "El paciente indicado no es válido" });
            }
            if (!(await puedeVerPaciente(req, paciente))) {
                return res.status(403).json({ mensaje: "No tienes permiso para ver este paciente" });
            }
            filtro = { paciente };
        }

        const consultas = await ConsultaNutricional.find(filtro)
            .sort({ fechaConsulta: -1 })
            .populate(POPULAR);
        res.json(consultas);
    } catch (error) {
        responderError(res, error);
    }
});

// GET /api/consultas/indicadores?paciente=ID -> indicadores de seguimiento
router.get("/indicadores", async (req, res) => {
    try {
        const pacienteId = req.usuario.rol === "paciente"
            ? req.usuario.paciente
            : req.query.paciente;

        if (!pacienteId || !mongoose.isValidObjectId(pacienteId)) {
            return res.status(400).json({ mensaje: "Indica un paciente válido" });
        }
        if (!(await puedeVerPaciente(req, pacienteId))) {
            return res.status(403).json({ mensaje: "No tienes permiso para ver este paciente" });
        }

        const consultas = await ConsultaNutricional.find({ paciente: pacienteId })
            .sort({ fechaConsulta: 1 });

        const mediciones = [];
        for (const c of consultas) {
            for (const ev of c.evaluaciones) {
                mediciones.push({ fecha: ev.fechaMedicion, pesoKg: ev.pesoKg });
            }
        }
        mediciones.sort((a, b) => a.fecha - b.fecha);

        const primera = mediciones[0] || null;
        const ultima = mediciones[mediciones.length - 1] || null;

        let variacionKg = null;
        let mensajeVariacion = null;
        if (mediciones.length >= 2) {
            variacionKg = Math.round((ultima.pesoKg - primera.pesoKg) * 100) / 100;
        } else {
            mensajeVariacion = "Todavía no hay información suficiente para calcular la variación";
        }

        res.json({
            paciente: pacienteId,
            numeroConsultas: consultas.length,
            primerPesoKg: primera ? primera.pesoKg : null,
            ultimoPesoKg: ultima ? ultima.pesoKg : null,
            variacionKg,
            mensajeVariacion,
            mediciones
        });
    } catch (error) {
        responderError(res, error);
    }
});

module.exports = router;