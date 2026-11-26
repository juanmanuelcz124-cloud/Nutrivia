const express = require("express");
const Paciente = require("../models/Paciente");
const Nutriologo = require("../models/Nutriologo");
const Consulta = require("../models/Consulta");
const Usuario = require("../models/Usuario");
const { verificarToken } = require("../middleware/auth");

const router = express.Router();
const ADMIN = ["administrador", "super_usuario"];

router.use(verificarToken);

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

function nombreDe(persona) {
    return persona ? `${persona.nombre} ${persona.apellido}` : "—";
}

// GET /api/resumen -> tarjetas y próximas citas según el rol
router.get("/", async (req, res) => {
    try {
        const { rol } = req.usuario;

        let filtro;
        if (ADMIN.includes(rol)) filtro = {};
        else if (rol === "nutriologo") filtro = { nutriologo: req.usuario.nutriologo };
        else if (rol === "paciente") filtro = { paciente: req.usuario.paciente };
        else return res.status(403).json({ mensaje: "No tienes permiso" });

        const proximasCitas = await Consulta.find({
            ...filtro,
            estatus: { $ne: "cancelada" },
            fechaHora: { $gte: new Date() }
        })
            .sort({ fechaHora: 1 })
            .limit(5)
            .populate("paciente", "nombre apellido")
            .populate("nutriologo", "nombre apellido");

        const proxima = proximasCitas[0];
        let tarjetas = [];

        if (ADMIN.includes(rol)) {
            const [pacientes, nutriologos, citas, pendientes, usuarios] = await Promise.all([
                Paciente.countDocuments(),
                Nutriologo.countDocuments(),
                Consulta.countDocuments(),
                Consulta.countDocuments({ estatus: "por_confirmar" }),
                Usuario.countDocuments()
            ]);
            tarjetas = [
                { titulo: "Pacientes", valor: pacientes, descripcion: "Registrados en el sistema" },
                { titulo: "Nutriólogos", valor: nutriologos, descripcion: "Registrados en el sistema" },
                { titulo: "Citas", valor: citas, descripcion: `${pendientes} por confirmar` },
                { titulo: "Usuarios", valor: usuarios, descripcion: "Cuentas con acceso" }
            ];

        } else if (rol === "nutriologo") {
            const [pacientes, citas, pendientes] = await Promise.all([
                Paciente.countDocuments(filtro),
                Consulta.countDocuments(filtro),
                Consulta.countDocuments({ ...filtro, estatus: "por_confirmar" })
            ]);
            tarjetas = [
                { titulo: "Mis pacientes", valor: pacientes, descripcion: "Asignados a ti" },
                { titulo: "Mis citas", valor: citas, descripcion: `${pendientes} por confirmar` },
                {
                    titulo: "Próxima cita",
                    valor: proxima ? formatearFecha(proxima.fechaHora) : "Sin citas",
                    descripcion: proxima ? nombreDe(proxima.paciente) : "No hay citas próximas"
                }
            ];

        } else if (rol === "paciente") {
            const [citas, paciente] = await Promise.all([
                Consulta.countDocuments(filtro),
                Paciente.findById(req.usuario.paciente).populate("nutriologo", "nombre apellido")
            ]);
            tarjetas = [
                { titulo: "Mis citas", valor: citas, descripcion: "Programadas y pasadas" },
                {
                    titulo: "Próxima cita",
                    valor: proxima ? formatearFecha(proxima.fechaHora) : "Sin citas",
                    descripcion: proxima ? (proxima.motivo || "Consulta") : "No tienes citas próximas"
                },
                {
                    titulo: "Mi nutriólogo",
                    valor: paciente && paciente.nutriologo ? nombreDe(paciente.nutriologo) : "Sin asignar",
                    descripcion: "Quien lleva tu plan"
                }
            ];
        }

        res.json({ rol, tarjetas, proximasCitas });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;