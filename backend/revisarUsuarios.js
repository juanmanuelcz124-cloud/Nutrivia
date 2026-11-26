const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Usuario = require("./models/Usuario");

async function revisarUsuarios() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        const total = await Usuario.countDocuments();
        console.log("Usuarios registrados:", total);

        const usuarios = await Usuario.find();
        console.log(usuarios);

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

revisarUsuarios();