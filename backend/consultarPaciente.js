const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Paciente = require("./models/Paciente");
const Nutriologo = require("./models/Nutriologo");

async function consultarPacientes() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // Buscar todos los pacientes y traer los datos del nutriólogo con populate()
        const pacientes = await Paciente.find().populate("nutriologo");

        console.log("Pacientes encontrados:", pacientes.length);
        console.log(JSON.stringify(pacientes, null, 2));

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

consultarPacientes();