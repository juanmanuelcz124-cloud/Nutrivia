import React, { useEffect, useState } from "react";
import { api } from "../../api";
import "../Pacientes/Pacientes.css";

function ahoraLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(
    d.getHours()
  )}:${p(d.getMinutes())}`;
}

const rejilla = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "14px",
};

const estiloTextarea = {
  width: "100%",
  minHeight: "90px",
  padding: "12px 14px",
  font: "inherit",
  color: "var(--crema, #EAF6EC)",
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(218,241,222,0.20)",
  borderRadius: "14px",
  outline: "none",
  resize: "vertical",
  boxSizing: "border-box",
};

function NuevaConsulta({ onCambiarPagina }) {
  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [resumen, setResumen] = useState(null);
  const [datos, setDatos] = useState({
    paciente: "",
    fechaConsulta: ahoraLocal(),
    motivo: "",
    observaciones: "",
    pesoKg: "",
    estatura: "",
    unidadEstatura: "cm",
    cinturaCm: "",
    caderaCm: "",
    grasaCorporalPct: "",
  });

  useEffect(() => {
    api("/pacientes")
      .then((lista) => {
        setPacientes(lista);
        if (lista.length > 0) {
          setDatos((d) => ({ ...d, paciente: lista[0]._id }));
        }
      })
      .catch((err) => setAviso({ tipo: "error", texto: err.message }))
      .finally(() => setCargando(false));
  }, []);

  const cambiar = (e) =>
    setDatos({ ...datos, [e.target.name]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setAviso(null);
    setResumen(null);
    setGuardando(true);

    try {
      const evaluacion = {
        pesoKg: Number(datos.pesoKg),
        estatura: Number(datos.estatura),
        unidadEstatura: datos.unidadEstatura,
      };
      for (const campo of ["cinturaCm", "caderaCm", "grasaCorporalPct"]) {
        if (datos[campo] !== "") evaluacion[campo] = Number(datos[campo]);
      }

      await api("/consultas", {
        method: "POST",
        body: JSON.stringify({
          paciente: datos.paciente,
          fechaConsulta: new Date(datos.fechaConsulta).toISOString(),
          motivo: datos.motivo,
          observaciones: datos.observaciones,
          evaluacion,
        }),
      });

      const ind = await api(`/consultas/indicadores?paciente=${datos.paciente}`);
      setResumen(ind);
      setAviso({ tipo: "ok", texto: "Consulta registrada correctamente" });
      setDatos({
        ...datos,
        fechaConsulta: ahoraLocal(),
        motivo: "",
        observaciones: "",
        pesoKg: "",
        estatura: "",
        cinturaCm: "",
        caderaCm: "",
        grasaCorporalPct: "",
      });
    } catch (err) {
      setAviso({ tipo: "error", texto: err.message });
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <p>Cargando pacientes...</p>;
  if (pacientes.length === 0) {
    return <p className="sin-datos">No tienes pacientes asignados para registrar consultas.</p>;
  }

  return (
    <div>
      {aviso && <div className={"aviso " + aviso.tipo}>{aviso.texto}</div>}

      {resumen && (
        <div className="aviso ok">
          Este paciente ya tiene {resumen.numeroConsultas}{" "}
          {resumen.numeroConsultas === 1 ? "consulta" : "consultas"}. Peso más reciente:{" "}
          {resumen.ultimoPesoKg} kg.{" "}
          {resumen.variacionKg !== null
            ? `Variación de peso: ${resumen.variacionKg > 0 ? "+" : ""}${resumen.variacionKg} kg.`
            : resumen.mensajeVariacion}{" "}
          {onCambiarPagina && (
            <button
              type="button"
              className="btn-secundario"
              style={{ marginLeft: "8px", padding: "6px 12px" }}
              onClick={() => onCambiarPagina("historial")}
            >
              Ver historial
            </button>
          )}
        </div>
      )}

      <form
        className="formulario tabla-contenedor"
        style={{ padding: "24px", maxWidth: "820px" }}
        onSubmit={guardar}
      >
        <h3 style={{ margin: 0 }}>Datos de la consulta</h3>

        <label>
          Paciente
          <select name="paciente" value={datos.paciente} onChange={cambiar} required>
            {pacientes.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
        </label>

        <div style={rejilla}>
          <label>
            Fecha y hora de la consulta
            <input
              type="datetime-local"
              name="fechaConsulta"
              value={datos.fechaConsulta}
              max={ahoraLocal()}
              onChange={cambiar}
              required
            />
          </label>
          <label>
            Motivo de la consulta
            <input name="motivo" value={datos.motivo} onChange={cambiar} required />
          </label>
        </div>

        <label>
          Observaciones generales
          <textarea
            name="observaciones"
            value={datos.observaciones}
            onChange={cambiar}
            style={estiloTextarea}
          />
        </label>

        <h3 style={{ margin: "6px 0 0" }}>Mediciones antropométricas</h3>

        <div style={rejilla}>
          <label>
            Peso (kg)
            <input
              type="number"
              step="any"
              name="pesoKg"
              value={datos.pesoKg}
              onChange={cambiar}
              required
            />
          </label>
          <label>
            Estatura
            <input
              type="number"
              step="any"
              name="estatura"
              value={datos.estatura}
              onChange={cambiar}
              required
            />
          </label>
          <label>
            Unidad de la estatura
            <select name="unidadEstatura" value={datos.unidadEstatura} onChange={cambiar}>
              <option value="cm">Centímetros (cm)</option>
              <option value="m">Metros (m)</option>
            </select>
          </label>
        </div>

        <div style={rejilla}>
          <label>
            Cintura (cm, opcional)
            <input
              type="number"
              step="any"
              name="cinturaCm"
              value={datos.cinturaCm}
              onChange={cambiar}
            />
          </label>
          <label>
            Cadera (cm, opcional)
            <input
              type="number"
              step="any"
              name="caderaCm"
              value={datos.caderaCm}
              onChange={cambiar}
            />
          </label>
          <label>
            Grasa corporal (%, opcional)
            <input
              type="number"
              step="any"
              name="grasaCorporalPct"
              value={datos.grasaCorporalPct}
              onChange={cambiar}
            />
          </label>
        </div>

        <div className="formulario-botones">
          <button type="submit" className="btn-primario" disabled={guardando}>
            {guardando ? "Guardando..." : "Registrar consulta"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NuevaConsulta;