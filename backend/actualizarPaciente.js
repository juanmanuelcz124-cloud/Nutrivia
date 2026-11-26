const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Paciente = require("./models/Paciente");
const Nutriologo = require("./models/Nutriologo");

async function actualizarPaciente() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // Actualizar los datos de un paciente con updateOne()
        const resultado = await Paciente.updateOne(
            { correo: "carlos@gmail.com" },
            { $set: { edad: 29, telefono: "5500112233" } }
        );

        console.log("Resultado de la actualización:");
        console.log(resultado);

        // Verificar el cambio
        const paciente = await Paciente.findOne({ correo: "carlos@gmail.com" }).populate("nutriologo");
        console.log("Paciente después de actualizar:");
        console.log(JSON.stringify(paciente, null, 2));

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

actualizarPaciente();