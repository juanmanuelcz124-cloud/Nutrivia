const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Paciente = require("./models/Paciente");
const Nutriologo = require("./models/Nutriologo");

async function eliminarPaciente() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // Buscar al nutriólogo para asignarlo al paciente de prueba
        const nutriologo = await Nutriologo.findOne({ cedula: "12345678" });

        // Crear un paciente de prueba
        const pacientePrueba = await Paciente.create({
            nombre: "Luis",
            apellido: "Prueba",
            correo: "luis@gmail.com",
            edad: 40,
            sexo: "Masculino",
            telefono: "5544332211",
            nutriologo: nutriologo._id
        });
        console.log("Paciente de prueba creado:", pacientePrueba.nombre, pacientePrueba.apellido);
        console.log("Total antes de eliminar:", await Paciente.countDocuments());

        // Eliminar al paciente con deleteOne()
        const resultado = await Paciente.deleteOne({ correo: "luis@gmail.com" });
        console.log("Resultado de la eliminación:");
        console.log(resultado);

        console.log("Total después de eliminar:", await Paciente.countDocuments());

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

eliminarPaciente();