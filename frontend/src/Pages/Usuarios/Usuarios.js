import React, { useEffect, useState } from "react";
import { api } from "../../api";
import Modal from "../../Components/Modal/Modal";
import Loader from "../../Components/Loader/Loader";
import "../Pacientes/Pacientes.css";

const ETIQUETA_ROL = {
  super_usuario: "Super usuario",
  administrador: "Administrador",
  nutriologo: "Nutriólogo",
  paciente: "Paciente",
};

const FORMULARIO_VACIO = {
  usuario: "",
  correo: "",
  password: "",
  rol: "administrador",
  nutriologo: "",
  paciente: "",
};

function formatearFecha(fecha) {
  if (!fecha) return "Nunca";
  return new Date(fecha).toLocaleString("es-MX", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function estadoDe(u) {
  if (u.bloqueado) return "Bloqueado";
  return u.activo ? "Activo" : "Inactivo";
}

function Usuarios({ usuario }) {
  const [usuarios, setUsuarios] = useState([]);
  const [nutriologos, setNutriologos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [formulario, setFormulario] = useState(null);
  const [edicion, setEdicion] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargarUsuarios = () =>
    api("/usuarios")
      .then(setUsuarios)
      .catch((err) => setAviso({ tipo: "error", texto: err.message }));

  useEffect(() => {
    cargarUsuarios().finally(() => setCargando(false));
    api("/nutriologos").then(setNutriologos).catch(() => {});
    api("/pacientes").then(setPacientes).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const puedeModificar = (u) =>
    u.rol !== "super_usuario" || usuario.rol === "super_usuario";
  const esMiCuenta = (u) => String(u._id) === String(usuario.id);

  // ---------- Crear ----------
  const abrirNuevo = () => {
    setErrorFormulario("");
    setFormulario({ ...FORMULARIO_VACIO });
  };

  const cambiarCampo = (e) => {
    const { name, value } = e.target;
    const datos = { ...formulario, [name]: value };
    if (name === "rol") {
      datos.nutriologo =
        value === "nutriologo" && nutriologos.length > 0 ? nutriologos[0]._id : "";
      datos.paciente =
        value === "paciente" && pacientes.length > 0 ? pacientes[0]._id : "";
    }
    setFormulario(datos);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrorFormulario("");

    const cuerpo = {
      usuario: formulario.usuario.trim(),
      password: formulario.password,
      rol: formulario.rol,
    };
    if (formulario.correo.trim()) cuerpo.correo = formulario.correo.trim();
    if (formulario.rol === "nutriologo") cuerpo.nutriologo = formulario.nutriologo;
    if (formulario.rol === "paciente") cuerpo.paciente = formulario.paciente;

    try {
      await api("/usuarios", { method: "POST", body: JSON.stringify(cuerpo) });
      setAviso({ tipo: "ok", texto: "Usuario creado correctamente" });
      setFormulario(null);
      await cargarUsuarios();
    } catch (err) {
      setErrorFormulario(
        err.message.includes("E11000")
          ? "Ya existe un usuario con ese nombre o correo"
          : err.message
      );
    }
  };

  // ---------- Editar ----------
  const abrirEditar = (u) => {
    setErrorFormulario("");
    setEdicion({
      id: u._id,
      usuario: u.usuario,
      correo: u.correo || "",
      password: "",
      activo: u.activo ? "true" : "false",
    });
  };

  const cambiarEdicion = (e) =>
    setEdicion({ ...edicion, [e.target.name]: e.target.value });

  const guardarEdicion = async (e) => {
    e.preventDefault();
    setErrorFormulario("");

    const cuerpo = {
      correo: edicion.correo.trim(),
      activo: edicion.activo === "true",
    };
    if (edicion.password) cuerpo.password = edicion.password;

    try {
      await api(`/usuarios/${edicion.id}`, {
        method: "PATCH",
        body: JSON.stringify(cuerpo),
      });
      setAviso({ tipo: "ok", texto: "Usuario actualizado correctamente" });
      setEdicion(null);
      await cargarUsuarios();
    } catch (err) {
      setErrorFormulario(err.message);
    }
  };

  // ---------- Eliminar ----------
  const eliminar = async () => {
    try {
      await api(`/usuarios/${aEliminar._id}`, { method: "DELETE" });
      setAviso({ tipo: "ok", texto: "Usuario eliminado correctamente" });
      await cargarUsuarios();
    } catch (err) {
      setAviso({ tipo: "error", texto: err.message });
    }
    setAEliminar(null);
  };

  if (cargando) return <Loader texto="Cargando usuarios..." />;

  return (
    <div>
      {aviso && <div className={"aviso " + aviso.tipo}>{aviso.texto}</div>}

      <div className="pacientes-barra">
        <button className="btn-primario" onClick={abrirNuevo}>
          + Nuevo usuario
        </button>
      </div>

      <div className="tabla-contenedor panel-cristal">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Último acceso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u, i) => (
              <tr key={u._id}>
                <td>{i + 1}</td>
                <td>{u.usuario}</td>
                <td>{u.correo || "—"}</td>
                <td>
                  <span className={"badge badge-rol-" + u.rol}>
                    {ETIQUETA_ROL[u.rol] || u.rol}
                  </span>
                </td>
                <td>
                  <span
                    className={
                      "badge badge-" +
                      (u.bloqueado ? "bloqueado" : u.activo ? "activo" : "inactivo")
                    }
                  >
                    {estadoDe(u)}
                  </span>
                </td>
                <td>{formatearFecha(u.ultimoAcceso)}</td>
                <td>
                  <div className="tabla-acciones">
                    {puedeModificar(u) && (
                      <button
                        className="btn-icono"
                        title="Editar"
                        onClick={() => abrirEditar(u)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" />
                          <path d="m14.8 5.7 3.5 3.5M4 20.8l-1-.8" />
                        </svg>
                      </button>
                    )}
                    {puedeModificar(u) && !esMiCuenta(u) && (
                      <button
                        className="btn-icono peligro"
                        title="Eliminar"
                        onClick={() => setAEliminar(u)}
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
        {usuarios.length === 0 && (
          <p className="sin-datos">No hay usuarios para mostrar.</p>
        )}
      </div>

      {formulario && (
        <Modal titulo="Nuevo usuario" onCerrar={() => setFormulario(null)}>
          <form className="formulario panel-cristal" onSubmit={guardar}>
            <label>
              Usuario
              <input
                name="usuario"
                value={formulario.usuario}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Correo (opcional)
              <input
                type="email"
                name="correo"
                value={formulario.correo}
                onChange={cambiarCampo}
              />
            </label>
            <label>
              Contraseña (mínimo 8 caracteres)
              <input
                type="password"
                name="password"
                minLength="8"
                value={formulario.password}
                onChange={cambiarCampo}
                required
              />
            </label>
            <label>
              Rol
              <select name="rol" value={formulario.rol} onChange={cambiarCampo}>
                <option value="administrador">Administrador</option>
                <option value="nutriologo">Nutriólogo</option>
                <option value="paciente">Paciente</option>
                {usuario.rol === "super_usuario" && (
                  <option value="super_usuario">Super usuario</option>
                )}
              </select>
            </label>

            {formulario.rol === "nutriologo" && (
              <label>
                Nutriólogo vinculado
                <select
                  name="nutriologo"
                  value={formulario.nutriologo}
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

            {formulario.rol === "paciente" && (
              <label>
                Paciente vinculado
                <select
                  name="paciente"
                  value={formulario.paciente}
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

      {edicion && (
        <Modal
          titulo={`Editar usuario: ${edicion.usuario}`}
          onCerrar={() => setEdicion(null)}
        >
          <form className="formulario panel-cristal" onSubmit={guardarEdicion}>
            <label>
              Correo
              <input
                type="email"
                name="correo"
                value={edicion.correo}
                onChange={cambiarEdicion}
              />
            </label>
            <label>
              Nueva contraseña (déjala vacía para no cambiarla)
              <input
                type="password"
                name="password"
                minLength="8"
                value={edicion.password}
                onChange={cambiarEdicion}
              />
            </label>
            <label>
              Estado
              <select
                name="activo"
                value={edicion.activo}
                onChange={cambiarEdicion}
              >
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </label>

            {errorFormulario && <div className="aviso error">{errorFormulario}</div>}

            <div className="formulario-botones">
              <button
                type="button"
                className="btn-secundario"
                onClick={() => setEdicion(null)}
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
        <Modal titulo="Eliminar usuario" onCerrar={() => setAEliminar(null)}>
          <p>
            ¿Seguro que quieres eliminar al usuario{" "}
            <strong>{aEliminar.usuario}</strong>? Esta acción no se puede deshacer.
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

export default Usuarios;