const mongoose = require("mongoose");

const nutriologoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    apellido: {
        type: String,
        required: true
    },
    cedula: {
        type: String,
        required: true,
        unique: true
    },
    especialidad: {
        type: String
    },
    telefono: {
        type: String
},
    correo: {
        type: String,
        unique: true,
        sparse: true
    }
});

const Nutriologo = mongoose.model("Nutriologo", nutriologoSchema);

module.exports = Nutriologo;