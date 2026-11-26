import React, { useEffect, useState } from "react";
import { api } from "../../api";
import Loader from "../../Components/Loader/Loader";
import "../Pacientes/Pacientes.css";

function MisDatos() {
  const [paciente, setPaciente] = useState(null);
  const [telefono, setTelefono] = useState("");
  const [claves, setClaves] = useState({ actual: "", nueva: "", repetir: "" });
  const [avisoTel, setAvisoTel] = useState(null);
  const [avisoClave, setAvisoClave] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api("/pacientes/mis-datos")
      .then((p) => {
        setPaciente(p);
        setTelefono(p.telefono || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const guardarTelefono = async (e) => {
    e.preventDefault();
    setAvisoTel(null);
    try {
      const p = await api("/pacientes/mis-datos", {
        method: "PATCH",
        body: JSON.stringify({ telefono }),
      });
      setPaciente(p);
      setAvisoTel({ tipo: "ok", texto: "Teléfono actualizado correctamente" });
    } catch (err) {
      setAvisoTel({ tipo: "error", texto: err.message });
    }
  };

  const cambiarClave = async (e) => {
    e.preventDefault();
    setAvisoClave(null);
    if (claves.nueva !== claves.repetir) {
      setAvisoClave({ tipo: "error", texto: "Las contraseñas nuevas no coinciden" });
      return;
    }
    try {
      await api("/pacientes/mis-datos/password", {
        method: "POST",
        body: JSON.stringify({ actual: claves.actual, nueva: claves.nueva }),
      });
      setClaves({ actual: "", nueva: "", repetir: "" });
      setAvisoClave({ tipo: "ok", texto: "Contraseña actualizada correctamente" });
    } catch (err) {
      setAvisoClave({ tipo: "error", texto: err.message });
    }
  };

  const cambiarClaveCampo = (e) =>
    setClaves({ ...claves, [e.target.name]: e.target.value });

  if (cargando) return <Loader texto="Cargando tus datos..." />;
  if (error) return <p>{error}</p>;

  const iniciales = `${paciente.nombre?.[0] || ""}${paciente.apellido?.[0] || ""}`.toUpperCase();

  return (
    <div style={{ display: "grid", gap: "24px", maxWidth: "640px" }}>
      <div className="tabla-contenedor panel-cristal" style={{ padding: "22px" }}>
        <div className="mis-datos-cabecera">
          <div className="mis-datos-avatar" aria-hidden="true">{iniciales}</div>
          <div>
            <h2 style={{ margin: 0 }}>
              {paciente.nombre} {paciente.apellido}
            </h2>
            <p>Perfil del paciente</p>
          </div>
        </div>
        <div className="dato">
          <span className="dato-etiqueta">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            Correo
          </span>
          <span>{paciente.correo}</span>
        </div>
        <div className="dato">
          <span className="dato-etiqueta">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            Edad
          </span>
          <span>{paciente.edad} años</span>
        </div>
        <div className="dato">
          <span className="dato-etiqueta">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="14" r="6" /><path d="M14.5 9.5 21 3m-5 0h5v5" /></svg>
            Sexo
          </span>
          <span>{paciente.sexo || "—"}</span>
        </div>
        <div className="dato">
          <span className="dato-etiqueta">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3h3l1.5 4-2 1.5a15 15 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3Z" /></svg>
            Teléfono
          </span>
          <span>{paciente.telefono || "—"}</span>
        </div>
        <div className="dato">
          <span className="dato-etiqueta">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
            Nutriólogo
          </span>
          <span>
            {paciente.nutriologo
              ? `${paciente.nutriologo.nombre} ${paciente.nutriologo.apellido}`
              : "Sin asignar"}
          </span>
        </div>
      </div>

      <form
        className="formulario tabla-contenedor panel-cristal"
        style={{ padding: "22px" }}
        onSubmit={guardarTelefono}
      >
        <h3 style={{ margin: 0 }}>Actualizar teléfono</h3>
        <label>
          Teléfono (10 dígitos)
          <input
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            required
          />
        </label>
        {avisoTel && <div className={"aviso " + avisoTel.tipo}>{avisoTel.texto}</div>}
        <div className="formulario-botones">
          <button type="submit" className="btn-primario">
            Guardar teléfono
          </button>
        </div>
      </form>

      <form
        className="formulario tabla-contenedor panel-cristal"
        style={{ padding: "22px" }}
        onSubmit={cambiarClave}
      >
        <h3 style={{ margin: 0 }}>Cambiar contraseña</h3>
        <label>
          Contraseña actual
          <input
            type="password"
            name="actual"
            value={claves.actual}
            onChange={cambiarClaveCampo}
            required
          />
        </label>
        <label>
          Nueva contraseña (mínimo 8 caracteres)
          <input
            type="password"
            name="nueva"
            value={claves.nueva}
            onChange={cambiarClaveCampo}
            minLength="8"
            required
          />
        </label>
        <label>
          Repetir nueva contraseña
          <input
            type="password"
            name="repetir"
            value={claves.repetir}
            onChange={cambiarClaveCampo}
            required
          />
        </label>
        {avisoClave && (
          <div className={"aviso " + avisoClave.tipo}>{avisoClave.texto}</div>
        )}
        <div className="formulario-botones">
          <button type="submit" className="btn-primario">
            Cambiar contraseña
          </button>
        </div>
      </form>
    </div>
  );
}

export default MisDatos;