import React from "react";
import logo from "../../Assets/Pictures/logo_sin_fondo.png";
import "./topbar.css";

const ETIQUETA_ROL = {
  super_usuario: "Super usuario",
  administrador: "Administrador",
  nutriologo: "Nutriólogo",
  paciente: "Paciente",
};

function Topbar({ titulo, usuario, onLogout, onMenuClick }) {
  const iniciales = (usuario.usuario || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-marca-movil">
        <img src={logo} alt="" />
        <span>Nutrivia</span>
      </div>
      {onMenuClick && (
        <button
          className="topbar-menu"
          type="button"
          aria-label="Abrir menú"
          onClick={onMenuClick}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
      <h1 className="topbar-titulo">{titulo}</h1>
      <div className="topbar-usuario">
        <div className="topbar-avatar" aria-hidden="true">{iniciales}</div>
        <div className="topbar-datos">
          <span className="topbar-nombre">{usuario.usuario}</span>
          <span className={"topbar-rol topbar-rol-" + usuario.rol}>
            {ETIQUETA_ROL[usuario.rol] || usuario.rol}
          </span>
        </div>
        <button className="topbar-salir" onClick={onLogout}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

export default Topbar;