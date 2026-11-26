import React, { useState } from 'react';
import Login from './Components/Login/login.js';
import Layout from './Components/Layout/layout.js';
import Dashboard from './Pages/Dashboard/Dashboard.js';
import Pacientes from './Pages/Pacientes/Pacientes.js';
import Usuarios from './Pages/Usuarios/Usuarios.js';
import Citas from './Pages/Citas/Citas.js';
import MisDatos from './Pages/MisDatos/MisDatos.js';
import './App.css';

const TITULOS = {
  dashboard: 'Inicio',
  pacientes: 'Pacientes',
  citas: 'Citas',
  'mis-citas': 'Mis citas',
  usuarios: 'Usuarios',
  'mis-datos': 'Mis datos',
};

// Pantalla a la que llega cada rol al iniciar sesión
const PAGINA_INICIAL = {
  administrador: 'dashboard',
  super_usuario: 'dashboard',
  nutriologo: 'pacientes',
  paciente: 'mis-datos',
};

function App() {
  const [usuarioActual, setUsuarioActual] = useState(() => {
    const guardado = sessionStorage.getItem('sesion');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [pagina, setPagina] = useState(() =>
    usuarioActual ? PAGINA_INICIAL[usuarioActual.rol] || 'dashboard' : 'dashboard'
  );

  const iniciarSesion = (usuario) => {
    sessionStorage.setItem('sesion', JSON.stringify(usuario));
    setUsuarioActual(usuario);
    setPagina(PAGINA_INICIAL[usuario.rol] || 'dashboard');
  };

  const cerrarSesion = () => {
    sessionStorage.removeItem('sesion');
    setUsuarioActual(null);
    setPagina('dashboard');
  };

  if (!usuarioActual) {
    return <Login onLogin={iniciarSesion} />;
  }

  const contenido = () => {
    switch (pagina) {
      case 'dashboard':
        return <Dashboard />;
      case 'pacientes':
        return <Pacientes usuario={usuarioActual} />;
      case 'usuarios':
        return <Usuarios usuario={usuarioActual} />;
      case 'citas':
      case 'mis-citas':
        return <Citas usuario={usuarioActual} />;
      case 'mis-datos':
        return <MisDatos />;
      default:
        return <p>Esta sección se está construyendo.</p>;
    }
  };

  return (
    <Layout
      usuario={usuarioActual}
      paginaActual={pagina}
      titulo={TITULOS[pagina]}
      onCambiarPagina={setPagina}
      onLogout={cerrarSesion}
    >
      {contenido()}
    </Layout>
  );
}

export default App;