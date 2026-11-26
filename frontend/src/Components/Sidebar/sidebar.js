import React from "react";
import logo from "../../Assets/Pictures/logo_sin_fondo.png";
import "./sidebar.css";

const MENU_ADMIN = [
  { id: "dashboard", texto: "Inicio" },
  { id: "pacientes", texto: "Pacientes" },
  { id: "citas", texto: "Citas" },
  { id: "usuarios", texto: "Usuarios" },
  { id: "historial", texto: "Historial de consultas" },
];

const MENUS = {
  administrador: MENU_ADMIN,
  super_usuario: MENU_ADMIN,
  nutriologo: [
    { id: "dashboard", texto: "Inicio" },
    { id: "pacientes", texto: "Mis pacientes" },
    { id: "citas", texto: "Citas" },
    { id: "nueva-consulta", texto: "Nueva consulta" },
    { id: "historial", texto: "Historial de consultas" },
  ],
  paciente: [
    { id: "dashboard", texto: "Inicio" },
    { id: "mis-datos", texto: "Mis datos" },
    { id: "citas", texto: "Mis citas" },
    { id: "historial", texto: "Historial de consultas" },
  ],
};

const ICONOS = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  pacientes: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  citas: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  usuarios: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  "mis-datos": <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="11" r="2.5" /><path d="M5.5 17a4 4 0 0 1 7 0M15 10h3M15 14h3" /></>,
  "nueva-consulta": <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M12 10v6m-3-3h6" /></>,
  historial: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

const CONSEJOS = [
  "Agrega una fruta fresca a tu desayuno.",
  "Toma agua durante el día, no solo cuando tengas sed.",
  "Llena la mitad de tu plato con verduras.",
  "Come con calma y escucha las señales de tu cuerpo.",
  "Prefiere alimentos frescos y de temporada.",
  "Incluye una fuente de proteína en tus comidas.",
  "Un paseo breve también suma a tu bienestar.",
];

function Sidebar({ rol, paginaActual, onCambiarPagina, abierto = false, onCerrar, onLogout }) {
  const opciones = MENUS[rol] || [];
  const consejoDelDia = CONSEJOS[new Date().getDay()];

  return (
    <>
      <aside className={"sidebar" + (abierto ? " abierto" : "")}>
        <div className="sidebar-logo">
          <img src={logo} alt="" />
          <div className="sidebar-marca">
            <span className="sidebar-nombre">Nutrivia</span>
            <span className="sidebar-descripcion">Nutrición con naturaleza</span>
          </div>
        </div>
        <nav className="sidebar-menu">
          {opciones.map((opcion) => (
            <button
              key={opcion.id}
              className={"sidebar-item" + (paginaActual === opcion.id ? " activo" : "")}
              title={opcion.texto}
              aria-label={opcion.texto}
              data-tooltip={opcion.texto}
              onClick={() => {
                onCambiarPagina(opcion.id);
                if (onCerrar) onCerrar();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">{ICONOS[opcion.id]}</svg>
              {opcion.texto}
            </button>
          ))}
        </nav>
        <aside className="sidebar-consejo">
          <div className="sidebar-consejo-cabecera">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 4C11 4 5 8 5 15c0 3 2 5 5 5 7 0 11-6 10-16Z" />
              <path d="m7 18 9-9" />
            </svg>
            Consejo del día
          </div>
          <p>{consejoDelDia}</p>
        </aside>
      </aside>
      <nav className="bottom-nav" aria-label="Navegación principal">
        {opciones.map((opcion) => (
          <button
            key={opcion.id}
            type="button"
            className={"bottom-nav__item" + (paginaActual === opcion.id ? " activo" : "")}
            aria-label={opcion.texto}
            title={opcion.texto}
            onClick={() => onCambiarPagina(opcion.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">{ICONOS[opcion.id]}</svg>
          </button>
        ))}
        <button
          type="button"
          className="bottom-nav__item"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          onClick={onLogout}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
        </button>
      </nav>
    </>
  );
}

export default Sidebar;