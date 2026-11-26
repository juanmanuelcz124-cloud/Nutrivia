const mongoose = require("mongoose");

// Subdocumento: se guarda dentro de cada consulta
const evaluacionSchema = new mongoose.Schema({
    fechaMedicion: { type: Date, required: true },
    pesoKg: { type: Number, required: true, min: 20, max: 500 },
    estatura: { type: Number, required: true },
    unidadEstatura: { type: String, required: true, enum: ["cm", "m"] },
    cinturaCm: { type: Number },
    caderaCm: { type: Number },
    grasaCorporalPct: { type: Number }
});

module.exports = evaluacionSchema;