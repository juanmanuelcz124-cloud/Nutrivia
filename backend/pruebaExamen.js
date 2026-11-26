// Prueba de los endpoints de pacientes (Segundo Examen Parcial)
const BASE = "http://localhost:3000/api";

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
    if (!r.datos || !r.datos.token) throw new Error(`No se pudo entrar con ${usuario}`);
    return r.datos.token;
}

function idNutriologo(token) {
    const carga = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return carga.nutriologo;
}

function mostrar(prueba, obtenido, esperado, extra = "") {
    const ok = obtenido === esperado ? "OK   " : "FALLO";
    console.log(`${ok} | ${prueba} -> ${obtenido} (esperado ${esperado}) ${extra}`);
}

async function main() {
    const tokenNutri = await login("nutri1", "Nutri123!");
    const tokenAdmin = await login("admin1", "Admin123!");
    const miId = idNutriologo(tokenNutri);

    let r = await llamar("GET", "/pacientes", null);
    mostrar("GET sin token", r.estado, 401);

    r = await llamar("GET", "/pacientes", tokenNutri);
    const todosSuyos = r.datos.every((p) => p.nutriologo && p.nutriologo._id === miId);
    mostrar("GET nutri1 (lista)", r.estado, 200, `| ${r.datos.length} pacientes, todos suyos: ${todosSuyos}`);

    r = await llamar("POST", "/pacientes", tokenNutri, {});
    mostrar("POST vacío", r.estado, 400, `| ${r.datos.mensaje}`);

    r = await llamar("POST", "/pacientes", tokenNutri, {
        nombre: "Prueba", apellido: "Edad", correo: "edad@prueba.com", edad: 17
    });
    mostrar("POST edad 17", r.estado, 400, `| ${r.datos.mensaje}`);

    r = await llamar("POST", "/pacientes", tokenNutri, {
        nombre: "Prueba", apellido: "Correo", correo: "sin-arroba", edad: 30
    });
    mostrar("POST correo inválido", r.estado, 400, `| ${r.datos.mensaje}`);

    const correo = `prueba${Date.now()}@ficticio.com`;
    r = await llamar("POST", "/pacientes", tokenNutri, {
        nombre: "Paciente", apellido: "Ficticio", correo, edad: 30,
        nutriologo: "000000000000000000000000" // intento de asignar a otro: se ignora
    });
    mostrar("POST válido", r.estado, 201);
    const creado = r.datos;
    mostrar("  asignado a nutri1", creado.nutriologo && creado.nutriologo._id, miId);

    r = await llamar("POST", "/pacientes", tokenNutri, {
        nombre: "Paciente", apellido: "Ficticio", correo, edad: 30
    });
    mostrar("POST correo duplicado", r.estado, 409, `| ${r.datos.mensaje}`);

    r = await llamar("PATCH", `/pacientes/${creado._id}`, tokenNutri, { telefono: "5599887766" });
    mostrar("PATCH paciente propio", r.estado, 200);

    r = await llamar("GET", `/pacientes/${creado._id}`, tokenNutri);
    mostrar("  cambio guardado en la base", r.datos.telefono, "5599887766");

    // Buscar un paciente de otro nutriólogo
    r = await llamar("GET", "/pacientes", tokenAdmin);
    const ajeno = r.datos.find((p) => p.nutriologo && p.nutriologo._id !== miId);
    if (ajeno) {
        r = await llamar("PATCH", `/pacientes/${ajeno._id}`, tokenNutri, { telefono: "5500000000" });
        mostrar("PATCH paciente ajeno", r.estado, 403, `| ${r.datos.mensaje}`);
        r = await llamar("GET", `/pacientes/${ajeno._id}`, tokenNutri);
        mostrar("GET paciente ajeno", r.estado, 403, `| ${r.datos.mensaje}`);
    } else {
        console.log("No hay pacientes de otro nutriólogo para probar el 403");
    }

    // Limpieza: elimina el paciente de prueba
    r = await llamar("DELETE", `/pacientes/${creado._id}`, tokenAdmin);
    mostrar("Limpieza (DELETE como admin)", r.estado, 200);
}

main().catch((e) => console.error("Error:", e.message));