const mongoose = require("mongoose");

const alimentoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    categoria: {
        type: String
    },
    caloriasPorcion: {
        type: Number
    },
    porcionBase: {
        type: String
    }
});

const Alimento = mongoose.model("Alimento", alimentoSchema);

module.exports = Alimento;