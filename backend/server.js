const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const Nutriologo = require("./models/Nutriologo");
const Paciente = require("./models/Paciente");
const Consulta = require("./models/Consulta");
const Alimento = require("./models/Alimento");
const PlanAlimenticio = require("./models/PlanAlimenticio");

const MONGO_URI = process.env.MONGO_URI;
const opciones = { upsert: true, new: true, runValidators: true };

async function conectarDB() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Conexión exitosa a MongoDB Atlas");

        // 1. Nutriólogo
        const nutriologo = await Nutriologo.findOneAndUpdate(
            { cedula: "12345678" },
            {
                nombre: "Ana",
                apellido: "Martínez",
                cedula: "12345678",
                especialidad: "Nutrición clínica",
                telefono: "5512345678",
                correo: "ana@gmail.com"
            },
            opciones
        );

        // 2. Paciente (Carlos ya existía; se actualiza su correo y se le asigna el nutriólogo)
        const paciente = await Paciente.findOneAndUpdate(
            { nombre: "Carlos", apellido: "López" },
            {
                nombre: "Carlos",
                apellido: "López",
                correo: "carlos@gmail.com",
                edad: 28,
                sexo: "Masculino",
                telefono: "5598765432",
                nutriologo: nutriologo._id
            },
            opciones
        );

        // 3. Alimento
        const alimento = await Alimento.findOneAndUpdate(
            { nombre: "Manzana" },
            {
                nombre: "Manzana",
                categoria: "Fruta",
                caloriasPorcion: 95,
                porcionBase: "1 pieza"
            },
            opciones
        );

        // 4. Consulta
        await Consulta.findOneAndUpdate(
            { paciente: paciente._id, motivo: "Primera consulta" },
            {
                paciente: paciente._id,
                nutriologo: nutriologo._id,
                fechaHora: new Date("2026-11-02T10:00:00"),
                motivo: "Primera consulta",
                pesoRegistrado: 78.5,
                observaciones: "Paciente sin alergias reportadas"
            },
            opciones
        );

        // 5. Plan alimenticio
        await PlanAlimenticio.findOneAndUpdate(
            { paciente: paciente._id, nombre: "Plan de pérdida de peso" },
            {
                paciente: paciente._id,
                nombre: "Plan de pérdida de peso",
                fechaInicio: new Date("2026-11-02"),
                caloriasDiarias: 1800,
                alimentos: [
                    { alimento: alimento._id, tiempoComida: "desayuno", cantidad: "1 pieza" }
                ]
            },
            opciones
        );

        console.log("Datos de ejemplo guardados en las 5 colecciones");

        // 6. Probar populate()
        const plan = await PlanAlimenticio.findOne({ paciente: paciente._id })
            .populate("paciente", "nombre apellido")
            .populate("alimentos.alimento", "nombre categoria");
        console.log("Plan con populate:");
        console.log(JSON.stringify(plan, null, 2));

    } catch (error) {
        console.error("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

conectarDB();