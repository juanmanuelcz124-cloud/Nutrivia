import React, { useEffect, useState } from "react";
import Card from "../../Components/Card/Card";
import Loader from "../../Components/Loader/Loader";
import { api } from "../../api";
import "../Pacientes/Pacientes.css";
import "./Dashboard.css";

const ICONOS = {
  "Pacientes": "🧑‍⚕️",
  "Nutriólogos": "🥗",
  "Citas": "📅",
  "Usuarios": "👥",
  "Mis pacientes": "🧑‍⚕️",
  "Mis citas": "📅",
  "Próxima cita": "⏰",
  "Mi nutriólogo": "🥗",
};

const ETIQUETA_ESTATUS = {
  por_confirmar: "Por confirmar",
  confirmada: "Confirmada",
  reservada: "Reservada",
  completada: "Completada",
  cancelada: "Cancelada",
};

const FRASE_ROL = {
  administrador: "Resumen general del sistema",
  super_usuario: "Resumen general del sistema",
  nutriologo: "Tus pacientes y tus citas",
  paciente: "Tu progreso y tus próximas citas",
};

function nombreDe(persona) {
  return persona ? `${persona.nombre} ${persona.apellido}` : "—";
}

function Dashboard() {
  const sesion = JSON.parse(sessionStorage.getItem("sesion") || "{}");
  const nombreUsuario = sesion.usuario || "Nutrivia";
  const fraseBienvenida = FRASE_ROL[sesion.rol] || "Tu espacio de bienestar";
  const [tarjetas, setTarjetas] = useState([]);
  const [citas, setCitas] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api("/resumen")
      .then((datos) => {
        setTarjetas(datos.tarjetas);
        setCitas(datos.proximasCitas || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Loader texto="Cargando información..." />;
  if (error) return <p>{error}</p>;

  return (
    <div className="dashboard-pagina">
      <section className="dashboard-banner panel-cristal">
        <p className="dashboard-banner-etiqueta">Nutrivia · Bienestar integral</p>
        <h2>Hola, {nombreUsuario}</h2>
        <p>{fraseBienvenida}</p>
      </section>

      <div className="dashboard-tarjetas">
        {tarjetas.map((t, indice) => (
          <Card
            key={t.titulo}
            icono={ICONOS[t.titulo] || "📊"}
            title={t.titulo}
            valor={t.valor}
            description={t.descripcion}
            style={{ animationDelay: `${indice * 0.08}s` }}
          />
        ))}
      </div>

      <h2 className="dashboard-subtitulo">Próximas citas</h2>
      <div className="tabla-contenedor panel-cristal">
        <table className="tabla">
          <thead>
            <tr>
              <th>Fecha y hora</th>
              <th>Paciente</th>
              <th>Nutriólogo</th>
              <th>Motivo</th>
              <th>Estatus</th>
            </tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c._id}>
                <td>
                  {new Date(c.fechaHora).toLocaleString("es-MX", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </td>
                <td>{nombreDe(c.paciente)}</td>
                <td>{nombreDe(c.nutriologo)}</td>
                <td>{c.motivo || "—"}</td>
                <td>
                  <span className={"badge badge-" + c.estatus}>
                    {ETIQUETA_ESTATUS[c.estatus] || c.estatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {citas.length === 0 && (
          <p className="sin-datos">No hay citas próximas.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;