require("dotenv").config();
const mongoose = require("mongoose");
const ConsultaNutricional = require("./models/ConsultaNutricional");

const BASE = "http://localhost:3000/api";
const CORREO_PACIENTE = "carlos@gmail.com"; // paciente de nutri1 vinculado a paciente1

async function llamar(metodo, ruta, token, cuerpo) {
    const r = await fetch(BASE + ruta, {
        method: metodo,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    let datos = null;
    try { datos = await r.json(); } catch (e) {}
    return { estado: r.status, datos };
}

async function login(usuario, password) {
    const r = await llamar("POST", "/auth/login", null, { usuario, password });
    return r.datos && r.datos.token ? r.datos.token : null;
}

function idNutriologo(token) {
    const carga = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return carga.nutriologo;
}

function mostrar(prueba, obtenido, esperado, extra = "") {
    const ok = obtenido === esperado ? "OK   " : "FALLO";
    console.log(`${ok} | ${prueba} -> ${obtenido} (esperado ${esperado}) ${extra}`);
}

const haceDias = (n) => new Date(Date.now() - n * 86400000).toISOString();

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    const creadas = [];

    try {
        const tokenNutri = await login("nutri1", "Nutri123!");
        const tokenAdmin = await login("admin1", "Admin123!");
        const tokenPac = await login("paciente1", "Paciente123!");
        if (!tokenNutri || !tokenAdmin) throw new Error("No se pudo entrar con nutri1 o admin1");
        const miId = idNutriologo(tokenNutri);

        const lista = (await llamar("GET", "/pacientes", tokenNutri)).datos;
        const paciente = lista.find((p) => p.correo === CORREO_PACIENTE);
        if (!paciente) throw new Error(`nutri1 no tiene un paciente con el correo ${CORREO_PACIENTE}`);

        const todos = (await llamar("GET", "/pacientes", tokenAdmin)).datos;
        const ajeno = todos.find((p) => p.nutriologo && p.nutriologo._id !== miId);

        const medicion = { pesoKg: 82.5, estatura: 170, unidadEstatura: "cm" };
        const valida = {
            paciente: paciente._id, fechaConsulta: haceDias(30),
            motivo: "Primera consulta", observaciones: "Prueba", evaluacion: medicion
        };

        let r = await llamar("GET", "/consultas", null);
        mostrar("GET sin token", r.estado, 401);

        r = await llamar("POST", "/consultas", tokenNutri, {});
        mostrar("POST vacío", r.estado, 400, `| ${r.datos.mensaje}`);

        r = await llamar("POST", "/consultas", tokenNutri, { ...valida, evaluacion: { ...medicion, pesoKg: 5 } });
        mostrar("POST peso 5 kg", r.estado, 400, `| ${r.datos.mensaje}`);

        r = await llamar("POST", "/consultas", tokenNutri, { ...valida, evaluacion: { ...medicion, unidadEstatura: "ft" } });
        mostrar("POST unidad inválida", r.estado, 400, `| ${r.datos.mensaje}`);

        r = await llamar("POST", "/consultas", tokenNutri, { ...valida, fechaConsulta: new Date(Date.now() + 5 * 86400000).toISOString() });
        mostrar("POST fecha futura", r.estado, 400, `| ${r.datos.mensaje}`);

        r = await llamar("POST", "/consultas", tokenNutri, { ...valida, paciente: "000000000000000000000000" });
        mostrar("POST paciente inexistente", r.estado, 404, `| ${r.datos.mensaje}`);

        if (ajeno) {
            r = await llamar("POST", "/consultas", tokenNutri, { ...valida, paciente: ajeno._id });
            mostrar("POST paciente de otro nutriólogo", r.estado, 403, `| ${r.datos.mensaje}`);
            r = await llamar("GET", `/consultas/indicadores?paciente=${ajeno._id}`, tokenNutri);
            mostrar("Indicadores de paciente ajeno", r.estado, 403);
        }

        r = await llamar("POST", "/consultas", tokenAdmin, valida);
        mostrar("POST como administrador", r.estado, 403, `| ${r.datos.mensaje}`);

        r = await llamar("GET", `/consultas/indicadores?paciente=${paciente._id}`, tokenNutri);
        const base = r.datos.numeroConsultas;
        mostrar("Indicadores iniciales", r.estado, 200, `| ${base} consultas previas`);

        // Consulta 1: hace 30 días, 82.5 kg, 170 cm
        r = await llamar("POST", "/consultas", tokenNutri, valida);
        mostrar("POST consulta 1", r.estado, 201);
        if (r.datos && r.datos._id) creadas.push(r.datos._id);

        r = await llamar("GET", `/consultas/indicadores?paciente=${paciente._id}`, tokenNutri);
        mostrar("  consultas realizadas", r.datos.numeroConsultas, base + 1);
        if (base === 0) {
            mostrar("  peso más reciente", r.datos.ultimoPesoKg, 82.5);
            mostrar("  variación (una sola medición)", r.datos.variacionKg, null, `| ${r.datos.mensajeVariacion}`);
        }

        // Consulta 2: hace 2 días, 80 kg, 1.70 m
        r = await llamar("POST", "/consultas", tokenNutri, {
            paciente: paciente._id, fechaConsulta: haceDias(2), motivo: "Seguimiento",
            observaciones: "Prueba", evaluacion: { pesoKg: 80, estatura: 1.7, unidadEstatura: "m" }
        });
        mostrar("POST consulta 2", r.estado, 201);
        if (r.datos && r.datos._id) creadas.push(r.datos._id);

        r = await llamar("GET", `/consultas/indicadores?paciente=${paciente._id}`, tokenNutri);
        mostrar("  consultas realizadas", r.datos.numeroConsultas, base + 2);
        if (base === 0) {
            mostrar("  peso más reciente", r.datos.ultimoPesoKg, 80);
            mostrar("  variación de peso", r.datos.variacionKg, -2.5);
        }

        r = await llamar("GET", "/consultas", tokenNutri);
        const propias = r.datos.filter((c) => creadas.includes(c._id)).length;
        mostrar("GET historial nutri1 incluye las 2 pruebas", propias, 2);

        if (tokenPac) {
            r = await llamar("GET", "/consultas", tokenPac);
            const soloSuyas = r.datos.every((c) => c.paciente._id === paciente._id);
            mostrar("GET historial paciente1 (solo las suyas)", soloSuyas, true, `| ${r.datos.length} consultas`);
        } else {
            console.log("OMITIDO | no se pudo entrar con paciente1 (revisa su contraseña)");
        }
    } finally {
        if (creadas.length > 0) {
            await ConsultaNutricional.deleteMany({ _id: { $in: creadas } });
            console.log(`Limpieza: ${creadas.length} consultas de prueba eliminadas`);
        }
        await mongoose.disconnect();
    }
}

main().catch((e) => console.error("Error:", e.message));