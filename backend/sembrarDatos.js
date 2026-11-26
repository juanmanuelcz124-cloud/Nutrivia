const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const argon2 = require("argon2");
const Nutriologo = require("./models/Nutriologo");
const Paciente = require("./models/Paciente");
const Consulta = require("./models/Consulta");
const Usuario = require("./models/Usuario");

const opciones = { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true };

async function crearPaciente(datos) {
    return Paciente.findOneAndUpdate({ correo: datos.correo }, datos, opciones);
}

async function crearCita(paciente, nutriologo, fecha, motivo, estatus) {
    const fechaHora = new Date(fecha);
    return Consulta.findOneAndUpdate(
        { paciente: paciente._id, fechaHora },
        { paciente: paciente._id, nutriologo: nutriologo._id, fechaHora, motivo, estatus },
        opciones
    );
}

async function crearUsuarioSiNoExiste(usuario, password, rol, vinculo) {
    const existe = await Usuario.findOne({ usuario });
    if (!existe) {
        await Usuario.create({
            usuario,
            passwordHash: await argon2.hash(password),
            rol,
            ...vinculo
        });
        console.log("Usuario creado:", usuario);
    }
}

async function sembrar() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // Nutriólogos
        const ana = await Nutriologo.findOne({ cedula: "12345678" });
        if (!ana) throw new Error("No existe la nutrióloga Ana (cédula 12345678)");

        const luis = await Nutriologo.findOneAndUpdate(
            { cedula: "87654321" },
            {
                nombre: "Luis",
                apellido: "Ramírez",
                cedula: "87654321",
                especialidad: "Nutrición deportiva",
                telefono: "5513572468",
                correo: "luis@gmail.com"
            },
            opciones
        );

        // Pacientes
        const carlos = await crearPaciente({
            nombre: "Carlos", apellido: "López", correo: "carlos@gmail.com",
            edad: 29, sexo: "Masculino", telefono: "5500112233", nutriologo: ana._id
        });
        const maria = await crearPaciente({
            nombre: "María", apellido: "Gómez", correo: "maria@gmail.com",
            edad: 30, sexo: "Femenino", telefono: "5511223344", nutriologo: ana._id
        });
        const pedro = await crearPaciente({
            nombre: "Pedro", apellido: "Sánchez", correo: "pedro@gmail.com",
            edad: 45, sexo: "Masculino", telefono: "5522334455", nutriologo: luis._id
        });
        const laura = await crearPaciente({
            nombre: "Laura", apellido: "Díaz", correo: "laura@gmail.com",
            edad: 35, sexo: "Femenino", telefono: "5533445566", nutriologo: luis._id
        });

        // Citas
        await crearCita(carlos, ana, "2026-11-20T09:00:00", "Seguimiento mensual", "confirmada");
        await crearCita(carlos, ana, "2026-12-04T09:00:00", "Control de peso", "por_confirmar");
        await crearCita(maria, ana, "2026-11-18T11:30:00", "Primera consulta", "confirmada");
        await crearCita(pedro, luis, "2026-11-19T16:00:00", "Plan deportivo", "confirmada");
        await crearCita(laura, luis, "2026-11-25T12:00:00", "Primera consulta", "por_confirmar");

        // Vincular los usuarios existentes con su nutriólogo o paciente
        await Usuario.updateOne({ usuario: "nutri1" }, { $set: { nutriologo: ana._id } });
        await Usuario.updateOne({ usuario: "paciente1" }, { $set: { paciente: carlos._id } });

        // Usuarios nuevos de prueba
        await crearUsuarioSiNoExiste("nutri2", "Nutri456!", "nutriologo", { nutriologo: luis._id });
        await crearUsuarioSiNoExiste("paciente2", "Paciente456!", "paciente", { paciente: maria._id });

        console.log("Datos de ejemplo listos");
        console.log("Nutriólogos:", await Nutriologo.countDocuments());
        console.log("Pacientes:", await Paciente.countDocuments());
        console.log("Citas:", await Consulta.countDocuments());
        console.log("Usuarios:", await Usuario.countDocuments());

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

sembrar();