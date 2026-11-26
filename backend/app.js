const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const pacientesRoutes = require("./routes/pacientesRoutes");
const citasRoutes = require("./routes/citasRoutes");
const consultasRoutes = require("./routes/consultasRoutes");
const resumenRoutes = require("./routes/resumenRoutes");
const usuariosRoutes = require("./routes/usuariosRoutes");
const nutriologosRoutes = require("./routes/nutriologosRoutes");

const app = express();
const PORT = 3000;

app.use(express.json());

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("Conexión exitosa a MongoDB Atlas"))
    .catch((error) => console.error("Error al conectar:", error.message));

// Ruta de bienvenida
app.get("/", (req, res) => {
    res.send("Bienvenido al Sistema Nutricional");
});

// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/citas", citasRoutes);
app.use("/api/consultas", consultasRoutes);
app.use("/api/resumen", resumenRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/nutriologos", nutriologosRoutes);

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});