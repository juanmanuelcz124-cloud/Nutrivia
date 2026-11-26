import React from "react";
import Sidebar from "../Sidebar/sidebar.js";
import Topbar from "../Topbar/topbar.js";
import "./layout.css";

function Layout({ usuario, paginaActual, titulo, onCambiarPagina, onLogout, children }) {
  return (
    <div className="layout">
      <Sidebar
        rol={usuario.rol}
        paginaActual={paginaActual}
        onCambiarPagina={onCambiarPagina}
        onLogout={onLogout}
      />
      <div className="layout-principal">
        <Topbar
          titulo={titulo}
          usuario={usuario}
          onLogout={onLogout}
        />
        <main key={paginaActual} className="layout-contenido">{children}</main>
      </div>
    </div>
  );
}

export default Layout;