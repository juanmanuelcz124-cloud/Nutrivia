import React, { useEffect, useState } from "react";
import { api } from "../../api";
import Card from "../../Components/Card/Card";
import Modal from "../../Components/Modal/Modal";
import "../Pacientes/Pacientes.css";

const rejilla = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "20px",
  marginBottom: "28px",
};

function fechaLarga(f) {
  return new Date(f).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
}

function fechaCorta(f) {
  return new Date(f).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

function nombreDe(persona) {
  return persona ? `${persona.nombre} ${persona.apellido}` : "—";
}

function ultimaEvaluacion(consulta) {
  const ev = consulta.evaluaciones || [];
  return ev.length > 0 ? ev[ev.length - 1] : null;
}

// Gráfica de línea del peso (SVG, sin librerías) con las mediciones reales
function GraficaPeso({ mediciones }) {
  const W = 640;
  const H = 240;
  const PAD = 40;
  const pesos = mediciones.map((m) => m.pesoKg);
  const min = Math.min(...pesos);
  const max = Math.max(...pesos);
  const x = (i) =>
    mediciones.length === 1
      ? W / 2
      : PAD + (i * (W - 2 * PAD)) / (mediciones.length - 1);
  const y = (p) =>
    max === min ? H / 2 : H - PAD - ((p - min) / (max - min)) * (H - 2 * PAD);
  const puntos = mediciones.map((m, i) => `${x(i)},${y(m.pesoKg)}`).join(" ");
  const todasLasEtiquetas = mediciones.length <= 10;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: "auto", maxHeight: "260px" }}
      role="img"
      aria-label="Gráfica de la evolución del peso"
    >
      <line
        x1={PAD}
        y1={H - PAD + 14}
        x2={W - PAD}
        y2={H - PAD + 14}
        style={{ stroke: "rgba(218,241,222,0.2)" }}
      />
      {mediciones.length > 1 && (
        <polyline
          points={puntos}
          fill="none"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ stroke: "var(--salvia-400, #8EB69B)" }}
        />
      )}
      {mediciones.map((m, i) => {
        const mostrar = todasLasEtiquetas || i === 0 || i === mediciones.length - 1;
        return (
          <g key={i}>
            <circle
              cx={x(i)}
              cy={y(m.pesoKg)}
              r="6"
              strokeWidth="2"
              style={{ fill: "var(--dorado-claro, #E8CF8A)", stroke: "#0B2B26" }}
            />
            {mostrar && (
              <>
                <text
                  x={x(i)}
                  y={y(m.pesoKg) - 14}
                  textAnchor="middle"
                  fontSize="13"
                  style={{ fill: "#DAF1DE" }}
                >
                  {m.pesoKg} kg
                </text>
                <text
                  x={x(i)}
                  y={H - PAD + 32}
                  textAnchor="middle"
                  fontSize="12"
                  style={{ fill: "rgba(218,241,222,0.7)" }}
                >
                  {fechaCorta(m.fecha)}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function HistorialConsultas({ usuario }) {
  const elige = usuario.rol !== "paciente"; // nutriólogo y administrador eligen paciente

  const [pacientes, setPacientes] = useState([]);
  const [pacienteId, setPacienteId] = useState("");
  const [consultas, setConsultas] = useState([]);
  const [indicadores, setIndicadores] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  // Nutriólogo y administrador: lista de pacientes para el selector
  useEffect(() => {
    if (!elige) return;
    api("/pacientes")
      .then((lista) => {
        setPacientes(lista);
        if (lista.length > 0) setPacienteId(lista[0]._id);
        else setCargando(false);
      })
      .catch((err) => {
        setError(err.message);
        setCargando(false);
      });
  }, [elige]);

  // Historial e indicadores desde la API
  useEffect(() => {
    if (elige && !pacienteId) return;
    const sufijo = elige ? `?paciente=${pacienteId}` : "";
    setCargando(true);
    setError("");
    Promise.all([
      api("/consultas" + sufijo),
      api("/consultas/indicadores" + sufijo),
    ])
      .then(([lista, ind]) => {
        setConsultas(lista);
        setIndicadores(ind);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [elige, pacienteId]);

  if (elige && !cargando && pacientes.length === 0 && !error) {
    return <p className="sin-datos">No hay pacientes para mostrar.</p>;
  }

  const ev = detalle ? ultimaEvaluacion(detalle) : null;

  return (
    <div>
      {elige && pacientes.length > 0 && (
        <div className="pacientes-barra">
          <select
            className="pacientes-buscar"
            style={{ flex: "0 0 320px", minWidth: 0 }}
            value={pacienteId}
            onChange={(e) => setPacienteId(e.target.value)}
          >
            {pacientes.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && <div className="aviso error">{error}</div>}

      {cargando && <p>Cargando historial...</p>}

      {!cargando && indicadores && (
        <>
          <div style={rejilla}>
            <Card
              icono="🗓️"
              title="Consultas realizadas"
              valor={indicadores.numeroConsultas}
              description="Registradas para este paciente"
            />
            <Card
              icono="⚖️"
              title="Peso más reciente"
              valor={indicadores.ultimoPesoKg !== null ? `${indicadores.ultimoPesoKg} kg` : "—"}
              description={
                indicadores.ultimoPesoKg !== null
                  ? "En la medición más reciente"
                  : "Todavía no hay mediciones"
              }
            />
            <Card
              icono="📉"
              title="Variación de peso"
              valor={
                indicadores.variacionKg !== null
                  ? `${indicadores.variacionKg > 0 ? "+" : ""}${indicadores.variacionKg} kg`
                  : "—"
              }
              description={
                indicadores.mensajeVariacion || "Entre la primera y la última medición"
              }
            />
          </div>

          {indicadores.mediciones.length > 0 && (
            <div
              className="tabla-contenedor"
              style={{ padding: "18px 22px", marginBottom: "24px" }}
            >
              <h3 style={{ margin: "0 0 10px" }}>Evolución del peso</h3>
              <GraficaPeso mediciones={indicadores.mediciones} />
            </div>
          )}

          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha de la consulta</th>
                  <th>Peso registrado</th>
                  <th>Motivo</th>
                  <th>Nutriólogo responsable</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {consultas.map((c) => {
                  const e = ultimaEvaluacion(c);
                  return (
                    <tr key={c._id}>
                      <td>{fechaLarga(c.fechaConsulta)}</td>
                      <td>{e ? `${e.pesoKg} kg` : "—"}</td>
                      <td>{c.motivo}</td>
                      <td>{nombreDe(c.nutriologo)}</td>
                      <td>
                        <div className="tabla-acciones">
                          <button
                            className="btn-icono"
                            title="Ver detalle"
                            onClick={() => setDetalle(c)}
                          >
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {consultas.length === 0 && (
              <p className="sin-datos">Todavía no hay consultas registradas.</p>
            )}
          </div>
        </>
      )}

      {detalle && (
        <Modal titulo="Detalle de la consulta" onCerrar={() => setDetalle(null)}>
          <div className="dato">
            <span>Fecha</span>
            <span>{fechaLarga(detalle.fechaConsulta)}</span>
          </div>
          <div className="dato">
            <span>Paciente</span>
            <span>{nombreDe(detalle.paciente)}</span>
          </div>
          <div className="dato">
            <span>Nutriólogo</span>
            <span>{nombreDe(detalle.nutriologo)}</span>
          </div>
          <div className="dato">
            <span>Motivo</span>
            <span>{detalle.motivo}</span>
          </div>
          <div className="dato">
            <span>Observaciones</span>
            <span>{detalle.observaciones || "—"}</span>
          </div>
          {ev && (
            <>
              <div className="dato">
                <span>Peso</span>
                <span>{ev.pesoKg} kg</span>
              </div>
              <div className="dato">
                <span>Estatura</span>
                <span>
                  {ev.estatura} {ev.unidadEstatura}
                </span>
              </div>
              {ev.cinturaCm !== undefined && (
                <div className="dato">
                  <span>Cintura</span>
                  <span>{ev.cinturaCm} cm</span>
                </div>
              )}
              {ev.caderaCm !== undefined && (
                <div className="dato">
                  <span>Cadera</span>
                  <span>{ev.caderaCm} cm</span>
                </div>
              )}
              {ev.grasaCorporalPct !== undefined && (
                <div className="dato">
                  <span>Grasa corporal</span>
                  <span>{ev.grasaCorporalPct} %</span>
                </div>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}

export default HistorialConsultas;