// Envía peticiones al backend incluyendo el token de la sesión
export async function api(ruta, opciones = {}) {
    const sesion = JSON.parse(sessionStorage.getItem("sesion") || "null");

    const respuesta = await fetch(`/api${ruta}`, {
    ...opciones,
    headers: {
        "Content-Type": "application/json",
        ...(sesion ? { Authorization: `Bearer ${sesion.token}` } : {}),
        ...opciones.headers,
    },
    });

    const datos = await respuesta.json();
    if (!respuesta.ok) {
    throw new Error(datos.mensaje || "Error en el servidor");
    }
    return datos;
}