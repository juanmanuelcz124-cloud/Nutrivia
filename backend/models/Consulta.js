const mongoose = require("mongoose");

const consultaSchema = new mongoose.Schema({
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
    fechaHora: {
        type: Date,
        required: true
    },
    motivo: {
        type: String
    },
    pesoRegistrado: {
        type: Number
    },
    observaciones: {
        type: String
    },
    estatus: {
        type: String,
        default: "por_confirmar"
    }
});

const Consulta = mongoose.model("Consulta", consultaSchema);

module.exports = Consulta;