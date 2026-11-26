const mongoose = require("mongoose");
const evaluacionSchema = require("./EvaluacionAntropometrica");

const consultaNutricionalSchema = new mongoose.Schema(
    {
        paciente: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Paciente",
            required: true
        },
        nutriologo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Nutriologo",
            required: true
        },
        fechaConsulta: { type: Date, required: true },
        motivo: { type: String, required: true, trim: true },
        observaciones: { type: String, trim: true },
        evaluaciones: {
            type: [evaluacionSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: "La consulta debe incluir una evaluación antropométrica"
            }
        }
    },
    { timestamps: true }
);

consultaNutricionalSchema.index({ paciente: 1, fechaConsulta: -1 });

module.exports = mongoose.model(
    "ConsultaNutricional",
    consultaNutricionalSchema,
    "consultas_nutricionales"
);