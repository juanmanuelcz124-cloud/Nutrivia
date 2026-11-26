const BASE = "http://localhost:3000/api";

const usuarios = [
    { usuario: "admin1", password: "Admin123!" },
    { usuario: "nutri1", password: "Nutri123!" },
    { usuario: "nutri2", password: "Nutri456!" },
    { usuario: "paciente1", password: "Paciente123!" }
];

const pruebas = [
    ["GET", "/pacientes"],
    ["GET", "/citas"],
    ["GET", "/resumen"],
    ["GET", "/usuarios"],
    ["POST", "/usuarios"]
];

async function iniciarSesion(credenciales) {
    const respuesta = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credenciales)
    });
    const datos = await respuesta.json();
    return datos.token;
}

async function pedir(token, metodo, ruta) {
    const respuesta = await fetch(BASE + ruta, {
        method: metodo,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: metodo === "POST" ? "{}" : undefined
    });
    const datos = await respuesta.json();
    return { estado: respuesta.status, datos };
}

function resumen(r) {
    if (Array.isArray(r.datos)) {
        return `${r.datos.length} registros`;
    }
    if (r.datos.tarjetas) {
        return r.datos.tarjetas.map((t) => `${t.titulo}: ${t.valor}`).join(" | ");
    }
    return String(r.datos.mensaje).slice(0, 55);
}

async function probar() {
    for (const credenciales of usuarios) {
        const token = await iniciarSesion(credenciales);
        console.log(`\n=== ${credenciales.usuario} ===`);
        for (const [metodo, ruta] of pruebas) {
            const r = await pedir(token, metodo, ruta);
            console.log(`${(metodo + " " + ruta).padEnd(18)} ${r.estado}  ${resumen(r)}`);
        }
    }
}

probar();