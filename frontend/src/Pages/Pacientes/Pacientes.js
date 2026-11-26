import React, { useEffect, useState } from "react";
import { api } from "../../api";
import Modal from "../../Components/Modal/Modal";
import Loader from "../../Components/Loader/Loader";
import "./Pacientes.css";

const ROLES_ADMIN = ["administrador", "super_usuario"];

const FORMULARIO_VACIO = {
  nombre: "",
  apellido: "",
  correo: "",
  edad: "",
  sexo: "Masculino",
  telefono: "",
  nutriologo: "",
};

function Pacientes({ usuario }) {
  const esAdmin = ROLES_ADMIN.includes(usuario.rol);
  const puedeGestionar = esAdmin || usuario.rol === "nutriologo";

  const [pacientes, setPacientes] = useState([]);
  const [nutriologos, setNutriologos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [formulario, setFormulario] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargarPacientes = () =>
    api("/pacientes")
      .then(setPacientes)
      .catch((err) => setAviso({ tipo: "error", texto: err.message }));

  useEffect(() => {
    cargarPacientes().finally(() => setCargando(false));
    if (esAdmin) {
      api("/nutriologos")
        .then(setNutriologos)
        .catch((err) => setAviso({ tipo: "error", texto: err.message }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirNuevo = () => {
    setErrorFormulario("");
    setFormulario({
      id: null,
      datos: {
        ...FORMULARIO_VACIO,
        nutriologo: nutriologos.length > 0 ? nutriologos[0]._id : "",
      },
    });
  };

  const abrirEditar = (p) => {
    setErrorFormulario("");
    setFormulario({
      id: p._id,
      datos: {
        nombre: p.nombre,
        apellido: p.apellido,
        correo: p.correo,
        edad: p.edad,
        sexo: p.sexo || "Masculino",
        telefono: p.telefono || "",
        nutriologo: p.nutriologo ? p.nutriologo._id : "",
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
    const cuerpo = JSON.stringify({
      ...formulario.datos,
      edad: Number(formulario.datos.edad),
    });

    try {
      if (formulario.id) {
        await api(`/pacientes/${formulario.id}`, { method: "PUT", body: cuerpo });
        setAviso({ tipo: "ok", texto: "Paciente actualizado correctamente" });
      } else {
        await api("/pacientes", { method: "POST", body: cuerpo });
        setAviso({ tipo: "ok", texto: "Paciente registrado correctamente" });
      }
      setFormulario(null);
      await cargarPacientes();
    } catch (err) {
      setErrorFormulario(
        err.message.includes("E11000")
          ? "Ya existe un paciente con ese correo"
          : err.message
      );
    }
  };

  const eliminar = async () => {
    try {
      await api(`/pacientes/${aEliminar._id}`, { method: "DELETE" });
      setAviso({ tipo: "ok", texto: "Paciente eliminado correctamente" });
      await cargarPacientes();
    } catch (err) {
      setAviso({ tipo: "error", texto: err.message });
    }
    setAEliminar(null);
  };

  const texto = busqueda.trim().toLowerCase();
  const filtrados = pacientes.filter((p) =>
    `${p.nombre} ${p.apellido} ${p.correo}`.toLowerCase().includes(texto)
  );

  if (cargando) return <Loader texto="Cargando pacientes..." />;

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
            placeholder="Buscar por nombre o correo"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        {puedeGestionar && (
          <button className="btn-primario" onClick={abrirNuevo}>
            + Nuevo paciente
          </button>
        )}
      </div>

      <div className="tabla-contenedor panel-cristal">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Contacto</th>
              <th>Edad</th>
              <th>Nutriólogo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p, i) => (
              <tr key={p._id}>
                <td>{i + 1}</td>
                <td>
                  {p.nombre} {p.apellido}
                </td>
                <td>
                  {p.correo}
                  <br />
                  {p.telefono}
                </td>
                <td>{p.edad}</td>
                <td>
                  {p.nutriologo
                    ? `${p.nutriologo.nombre} ${p.nutriologo.apellido}`
                    : "Sin asignar"}
                </td>
                <td>
                  <div className="tabla-acciones">
                    <button
                      className="btn-icono"
                      title="Ver detalle"
                      onClick={() => setSeleccionado(p)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    {puedeGestionar && (
                      <button
                        className="btn-icono"
                        title="Editar"
                        onClick={() => abrirEditar(p)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" />
                          <path d="m14.8 5.7 3.5 3.5M4 20.8l-1-.8" />
                        </svg>
                      </button>
                    )}
                    {esAdmin && (
                      <button
                        className="btn-icono peligro"
                        title="Eliminar"
                        onClick={() => setAEliminar(p)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                          <path d="M10 10v6M14 10v6" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtrados.length === 0 && (
          <p className="sin-datos">No hay pacientes para mostrar.</p>
        )}
      </div>

      {seleccionado && (
        <Modal
          titulo={`${seleccionado.nombre} ${seleccionado.apellido}`}
          onCerrar={() => setSeleccionado(null)}
        >
          <div className="dato">
            <span>Edad</span>
            <span>{seleccionado.edad} años</span>
          </div>
          <div className="dato">
            <span>Sexo</span>
            <span>{seleccionado.sexo || "—"}</span>
          </div>
          <div className="dato">
            <span>Correo</span>
            <span>{seleccionado.correo}</span>
          </div>
          <div className="dato">
            <span>Teléfono</span>
            <span>{seleccionado.telefono || "—"}</span>
          </div>
          <div className="dato">
            <span>Nutriólogo</span>
            <span>
              {seleccionado.nutriologo
                ? `${seleccionado.nutriologo.nombre} ${seleccionado.nutriologo.apellido}`
                : "Sin asignar"}
            </span>
          </div>
        </Modal>
      )}

      {formulario && (
        <Modal
          titulo={formulario.id ? "Editar paciente" : "Nuevo paciente"}
          onCerrar={() => setFormulario(null)}
        >
          <form className="formulario panel-cristal" onSubmit={guardar}>
            <label>
              Nombre
              <input
                name="nombre"
                value={formulario.datos.nombre}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Apellido
              <input
                name="apellido"
                value={formulario.datos.apellido}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Correo
              <input
                type="email"
                name="correo"
                value={formulario.datos.correo}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Edad (18 a 65)
              <input
                type="number"
                name="edad"
                value={formulario.datos.edad}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Sexo
              <select name="sexo" value={formulario.datos.sexo} onChange={cambiarCampo}>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
            </label>
            <label>
              Teléfono
              <input
                name="telefono"
                value={formulario.datos.telefono}
                onChange={cambiarCampo}
              />
            </label>

            {esAdmin && (
              <label>
                Nutriólogo
                <select
                  name="nutriologo"
                  value={formulario.datos.nutriologo}
                  onChange={cambiarCampo}
                  required
                >
                  {nutriologos.map((n) => (
                    <option key={n._id} value={n._id}>
                      {n.nombre} {n.apellido}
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

      {aEliminar && (
        <Modal titulo="Eliminar paciente" onCerrar={() => setAEliminar(null)}>
          <p>
            ¿Seguro que quieres eliminar a{" "}
            <strong>
              {aEliminar.nombre} {aEliminar.apellido}
            </strong>
            ? Esta acción no se puede deshacer.
          </p>
          <div className="formulario-botones">
            <button className="btn-secundario" onClick={() => setAEliminar(null)}>
              Cancelar
            </button>
            <button className="btn-peligro" onClick={eliminar}>
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Pacientes;