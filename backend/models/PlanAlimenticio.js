const mongoose = require("mongoose");

const planAlimenticioSchema = new mongoose.Schema({
    paciente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Paciente",
        required: true
    },
    nombre: {
        type: String,
        required: true
    },
    fechaInicio: {
        type: Date,
        required: true
    },
    fechaFin: {
        type: Date
    },
    caloriasDiarias: {
        type: Number
    },
    estatus: {
        type: String,
        default: "activo"
    },
    alimentos: [
        {
            alimento: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Alimento",
                required: true
            },
            tiempoComida: {
                type: String,
                required: true
            },
            cantidad: {
                type: String
            }
        }
    ]
});

const PlanAlimenticio = mongoose.model("PlanAlimenticio", planAlimenticioSchema);

module.exports = PlanAlimenticio;