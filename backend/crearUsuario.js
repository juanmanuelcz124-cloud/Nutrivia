const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const argon2 = require("argon2");
const Usuario = require("./models/Usuario");

// Los datos llegan desde la terminal: node crearUsuario.js <usuario> <password> <rol>
const [, , usuario, password, rol] = process.argv;

async function crearUsuario() {
    try {
        if (!usuario || !password || !rol) {
            console.log("Uso: node crearUsuario.js <usuario> <password> <rol>");
            return;
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // Cifrar la contraseña con Argon2 (se guarda el hash, nunca el texto plano)
        const passwordHash = await argon2.hash(password);

        const nuevoUsuario = await Usuario.create({
            usuario,
            passwordHash,
            rol
        });

        console.log("Usuario creado correctamente:");
        console.log(nuevoUsuario);

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

crearUsuario();