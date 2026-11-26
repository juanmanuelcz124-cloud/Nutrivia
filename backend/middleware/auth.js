const jwt = require("jsonwebtoken");

// Verifica que la petición traiga un token válido
function verificarToken(req, res, next) {
    const encabezado = req.headers.authorization || "";
    const [tipo, token] = encabezado.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ mensaje: "Token no proporcionado" });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ mensaje: "Token inválido o expirado" });
    }
}

// Permite el acceso solo a los roles indicados
function permitirRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({ mensaje: "No tienes permiso para realizar esta acción" });
        }
        next();
    };
}

module.exports = { verificarToken, permitirRoles };