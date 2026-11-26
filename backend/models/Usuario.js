const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
    {
        usuario: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        correo: {
            type: String,
            trim: true,
            lowercase: true,
            unique: true,
            sparse: true
        },
        passwordHash: {
            type: String,
            required: true
        },
        rol: {
            type: String,
            required: true,
            enum: ["super_usuario", "administrador", "nutriologo", "paciente"]
        },
        activo: {
            type: Boolean,
            default: true
        },
        intentos: {
            type: Number,
            default: 0
        },
        bloqueado: {
            type: Boolean,
            default: false
        },
        bloqueadoEn: { type: Date },
        bloqueadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
        desbloqueadoEn: { type: Date },
        desbloqueadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
        ultimoAcceso: { type: Date },
        creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
        nutriologo: { type: mongoose.Schema.Types.ObjectId, ref: "Nutriologo" },
        paciente: { type: mongoose.Schema.Types.ObjectId, ref: "Paciente" }
    },
    { timestamps: true }
);

const Usuario = mongoose.model("Usuario", usuarioSchema);

module.exports = Usuario;