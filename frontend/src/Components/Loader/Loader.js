import React from "react";
import "./Loader.css";

function Loader({ texto }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader-sr-only">{texto || "Cargando"}</span>
      <span className="loader-hojas" aria-hidden="true">
        <span className="loader-hoja" />
        <span className="loader-hoja" />
        <span className="loader-hoja" />
      </span>
      {texto && <span className="loader-texto" aria-hidden="true">{texto}</span>}
    </div>
  );
}

export default Loader;
