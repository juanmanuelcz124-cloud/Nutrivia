import React, { useEffect, useState } from "react";
import { api } from "../../api";
import Modal from "../../Components/Modal/Modal";
import Loader from "../../Components/Loader/Loader";
import "../Pacientes/Pacientes.css";

const ROLES_ADMIN = ["administrador", "super_usuario"];

const ETIQUETA_ESTATUS = {
  por_confirmar: "Por confirmar",
  confirmada: "Confirmada",
  reservada: "Reservada",
  completada: "Completada",
  cancelada: "Cancelada",
};

function formatear(fecha) {
  return new Date(fecha).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Convierte una fecha a el formato que pide <input type="datetime-local">
function aInputLocal(fecha) {
  const d = new Date(fecha);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(
    d.getHours()
  )}:${p(d.getMinutes())}`;
}

function nombreDe(persona) {
  return persona ? `${persona.nombre} ${persona.apellido}` : "—";
}

function Citas({ usuario }) {
  const puedeGestionar =
    ROLES_ADMIN.includes(usuario.rol) || usuario.rol === "nutriologo";

  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstatus, setFiltroEstatus] = useState("todos");
  const [seleccionada, setSeleccionada] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargarCitas = () =>
    api("/citas")
      .then(setCitas)
      .catch((err) => setAviso({ tipo: "error", texto: err.message }));

  useEffect(() => {
    cargarCitas().finally(() => setCargando(false));
    if (puedeGestionar) {
      api("/pacientes")
        .then(setPacientes)
        .catch((err) => setAviso({ tipo: "error", texto: err.message }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirNueva = () => {
    setErrorFormulario("");
    setFormulario({
      id: null,
      datos: {
        paciente: pacientes.length > 0 ? pacientes[0]._id : "",
        fechaHora: "",
        motivo: "",
        estatus: "por_confirmar",
      },
    });
  };

  const abrirEditar = (c) => {
    setErrorFormulario("");
    setFormulario({
      id: c._id,
      datos: {
        paciente: c.paciente ? c.paciente._id : "",
        fechaHora: aInputLocal(c.fechaHora),
        motivo: c.motivo || "",
        estatus: c.estatus,
      },
    });
  };

  const cambiarCampo = (e) => {
    setFormulario({
      ...formulario,
      datos: { ...formulario.datos, [e.target.name]: e.target.value },
    });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrorFormulario("");
    const d = formulario.datos;
    const fechaISO = d.fechaHora ? new Date(d.fechaHora).toISOString() : "";

    try {
      if (formulario.id) {
        await api(`/citas/${formulario.id}`, {
          method: "PUT",
          body: JSON.stringify({
            fechaHora: fechaISO,
            motivo: d.motivo,
            estatus: d.estatus,
          }),
        });
        setAviso({ tipo: "ok", texto: "Cita actualizada correctamente" });
      } else {
        await api("/citas", {
          method: "POST",
          body: JSON.stringify({
            paciente: d.paciente,
            fechaHora: fechaISO,
            motivo: d.motivo,
          }),
        });
        setAviso({ tipo: "ok", texto: "Cita registrada correctamente" });
      }
      setFormulario(null);
      await cargarCitas();
    } catch (err) {
      setErrorFormulario(err.message);
    }
  };

  const cancelar = async (c) => {
    if (!window.confirm("¿Cancelar esta cita?")) return;
    try {
      await api(`/citas/${c._id}`, {
        method: "PATCH",
        body: JSON.stringify({ estatus: "cancelada" }),
      });
      setAviso({ tipo: "ok", texto: "Cita cancelada correctamente" });
      await cargarCitas();
    } catch (err) {
      setAviso({ tipo: "error", texto: err.message });
    }
  };

  const texto = busqueda.trim().toLowerCase();
  const filtradas = citas.filter((c) => {
    const coincideTexto = `${nombreDe(c.paciente)} ${nombreDe(c.nutriologo)} ${
      c.motivo || ""
    }`
      .toLowerCase()
      .includes(texto);
    const coincideEstatus =
      filtroEstatus === "todos" || c.estatus === filtroEstatus;
    return coincideTexto && coincideEstatus;
  });

  if (cargando) return <Loader texto="Cargando citas..." />;

  return (
    <div>
      {aviso && <div className={"aviso " + aviso.tipo}>{aviso.texto}</div>}

      <div className="pacientes-barra">
        <div className="buscador-contenedor">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            className="pacientes-buscar"
            type="text"
            placeholder="Buscar por paciente, nutriólogo o motivo"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          className="pacientes-buscar"
          style={{ flex: "0 0 200px", minWidth: 0 }}
          value={filtroEstatus}
          onChange={(e) => setFiltroEstatus(e.target.value)}
        >
          <option value="todos">Todos los estatus</option>
          {Object.entries(ETIQUETA_ESTATUS).map(([valor, etiqueta]) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        {puedeGestionar && (
          <button className="btn-primario" onClick={abrirNueva}>
            + Nueva cita
          </button>
        )}
      </div>

      <div className="tabla-contenedor panel-cristal">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha y hora</th>
              <th>Paciente</th>
              <th>Nutriólogo</th>
              <th>Motivo</th>
              <th>Estatus</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((c, i) => (
              <tr key={c._id}>
                <td>{i + 1}</td>
                <td>{formatear(c.fechaHora)}</td>
                <td>{nombreDe(c.paciente)}</td>
                <td>{nombreDe(c.nutriologo)}</td>
                <td>{c.motivo || "—"}</td>
                <td>
                  <span className={"badge badge-" + c.estatus}>
                    {ETIQUETA_ESTATUS[c.estatus] || c.estatus}
                  </span>
                </td>
                <td>
                  <div className="tabla-acciones">
                    <button
                      className="btn-icono"
                      title="Ver detalle"
                      onClick={() => setSeleccionada(c)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    {puedeGestionar && (
                      <>
                        <button
                          className="btn-icono"
                          title="Editar"
                          onClick={() => abrirEditar(c)}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" />
                            <path d="m14.8 5.7 3.5 3.5M4 20.8l-1-.8" />
                          </svg>
                        </button>
                        {c.estatus !== "cancelada" && (
                          <button
                            className="btn-icono peligro"
                            title="Cancelar cita"
                            onClick={() => cancelar(c)}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <circle cx="12" cy="12" r="9" />
                              <path d="m5.6 5.6 12.8 12.8" />
                            </svg>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtradas.length === 0 && (
          <p className="sin-datos">No hay citas para mostrar.</p>
        )}
      </div>

      {seleccionada && (
        <Modal titulo="Detalle de la cita" onCerrar={() => setSeleccionada(null)}>
          <div className="dato">
            <span>Fecha y hora</span>
            <span>{formatear(seleccionada.fechaHora)}</span>
          </div>
          <div className="dato">
            <span>Paciente</span>
            <span>{nombreDe(seleccionada.paciente)}</span>
          </div>
          <div className="dato">
            <span>Nutriólogo</span>
            <span>{nombreDe(seleccionada.nutriologo)}</span>
          </div>
          <div className="dato">
            <span>Motivo</span>
            <span>{seleccionada.motivo || "—"}</span>
          </div>
          <div className="dato">
            <span>Estatus</span>
            <span>
              <span className={"badge badge-" + seleccionada.estatus}>
                {ETIQUETA_ESTATUS[seleccionada.estatus] || seleccionada.estatus}
              </span>
            </span>
          </div>
          <div className="dato">
            <span>Peso registrado</span>
            <span>
              {seleccionada.pesoRegistrado
                ? `${seleccionada.pesoRegistrado} kg`
                : "—"}
            </span>
          </div>
          <div className="dato">
            <span>Observaciones</span>
            <span>{seleccionada.observaciones || "—"}</span>
          </div>
        </Modal>
      )}

      {formulario && (
        <Modal
          titulo={formulario.id ? "Editar cita" : "Nueva cita"}
          onCerrar={() => setFormulario(null)}
        >
          <form className="formulario panel-cristal" onSubmit={guardar}>
            {!formulario.id && (
              <label>
                Paciente
                <select
                  name="paciente"
                  value={formulario.datos.paciente}
                  onChange={cambiarCampo}
                  required
                >
                  {pacientes.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.nombre} {p.apellido}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Fecha y hora
              <input
                type="datetime-local"
                name="fechaHora"
                value={formulario.datos.fechaHora}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Motivo
              <input
                name="motivo"
                value={formulario.datos.motivo}
                onChange={cambiarCampo}
              />
            </label>
            {formulario.id && (
              <label>
                Estatus
                <select
                  name="estatus"
                  value={formulario.datos.estatus}
                  onChange={cambiarCampo}
                >
                  {Object.entries(ETIQUETA_ESTATUS).map(([valor, etiqueta]) => (
                    <option key={valor} value={valor}>
                      {etiqueta}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {errorFormulario && <div className="aviso error">{errorFormulario}</div>}

            <div className="formulario-botones">
              <button
                type="button"
                className="btn-secundario"
                onClick={() => setFormulario(null)}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-primario">
                Guardar
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Citas;