import React, { useState } from "react";
import styled, { createGlobalStyle, keyframes } from "styled-components";
import fondo from "../../Assets/Pictures/login-fondo.jpg";
import logoNutrivia from "../../Assets/Pictures/logo_sin_fondo.png";

// Nombre de la app: Nutrivia (antes "La Nutria").
const NOMBRE_APP = "Nutrivia";

const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; }
  html, body, #root { margin: 0; min-height: 100%; width: 100%; }
  body { font-family: var(--fuente-texto); }
  button, input { font: inherit; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

const sway = keyframes`
  0%, 100% { transform: rotate(-4deg); }
  50% { transform: rotate(4deg); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Page = styled.main`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px 16px;
  overflow: hidden;
  position: relative;
  background: linear-gradient(135deg, var(--verde-900), var(--verde-700));

  &::before,
  &::after {
    content: "";
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
  }

  &::before {
    background-image: url(${fondo}), linear-gradient(135deg, var(--verde-900), var(--verde-700));
    background-size: cover;
    background-position: center;
    filter: blur(1px) saturate(115%);
    transform: scale(1.05);
  }

  &::after {
    background: linear-gradient(rgba(15, 26, 20, 0.05), rgba(15, 26, 20, 0.12));
  }

  @media (prefers-reduced-motion: reduce) {
    &, & * {
      animation: none !important;
      scroll-behavior: auto !important;
      transition: none !important;
    }
  }
`;

const GlassCard = styled.section`
  width: 100%;
  max-width: 1000px;
  min-height: 580px;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  overflow: hidden;
  position: relative;
  z-index: 1;
  color: var(--crema);
  background: rgba(15, 26, 20, 0.10);
  backdrop-filter: blur(3px) saturate(120%);
  -webkit-backdrop-filter: blur(3px) saturate(120%);
  border: 1px solid rgba(229, 195, 101, 0.32);
  border-radius: 32px;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(242, 215, 129, 0.24);
  animation: ${fadeUp} 0.6s ease both;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    max-width: 460px;
    border-radius: 24px;
  }
`;

const Hero = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 34px;
  padding: 40px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.035), transparent 72%);
  border-right: 1px solid rgba(229, 195, 101, 0.28);

  @media (max-width: 860px) {
    min-height: 160px;
    gap: 20px;
    padding: 24px 28px;
    border-right: 0;
    border-bottom: 1px solid rgba(229, 195, 101, 0.28);
  }

  @media (max-width: 520px) {
    padding: 22px;
  }
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--fuente-titulo);
  font-size: 30px;
  font-weight: 700;
  line-height: 1;

  svg {
    width: 40px;
    height: 40px;
    color: var(--oro-300);
    animation: ${sway} 6s ease-in-out infinite;
    transform-origin: center;
  }

  @media (max-width: 860px) {
    font-size: 27px;
  }
`;

const HeroArtwork = styled.img`
  display: block;
  align-self: center;
  width: min(100%, 300px);
  height: clamp(140px, 22vw, 220px);
  object-fit: contain;
  filter: drop-shadow(0 10px 24px rgba(215, 173, 79, 0.25));

  @media (max-width: 860px) {
    width: min(100%, 220px);
    height: clamp(120px, 38vw, 180px);
  }
`;

const HeroContent = styled.div`
  max-width: 390px;

  @media (max-width: 860px) {
    max-width: none;
  }
`;

const HeroTitle = styled.h2`
  margin: 0 0 14px;
  color: var(--crema);
  font-family: var(--fuente-titulo);
  font-size: 40px;
  font-weight: 700;
  line-height: 1.1;

  @media (max-width: 860px) {
    margin: 0;
    font-size: 26px;
  }
`;

const HeroDescription = styled.p`
  margin: 0;
  color: var(--texto-suave);
  font-size: 15px;
  line-height: 1.7;

  @media (max-width: 860px) {
    display: none;
  }
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px 24px;
  margin-top: 24px;

  @media (max-width: 520px) {
    gap: 12px 18px;
    margin-top: 18px;
  }
`;

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  color: var(--crema);
  font-size: 14px;
  white-space: nowrap;

  @media (max-width: 860px) {
    font-size: 13px;
  }
`;

const FormSide = styled.div`
  padding: 56px 52px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  @media (max-width: 860px) {
    padding: 28px 22px 32px;
  }

  @media (max-width: 520px) {
    padding: 28px 22px;
  }
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 30px;

  h1 {
    margin: 0 0 10px;
    color: var(--crema);
    font-family: var(--fuente-titulo);
    font-size: 46px;
    font-weight: 700;
  }

  p {
    margin: 0;
    color: var(--texto-suave);
    font-size: 15px;
  }

  @media (max-width: 520px) {
    h1 { font-size: 36px; }
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;

  label {
    color: var(--crema);
    font-size: 13px;
    font-weight: 500;
  }

  input {
    width: 100%;
    height: 50px;
    padding: 0 16px;
    color: var(--crema);
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid var(--cristal-borde);
    border-radius: 14px;
    outline: none;
    transition: 0.25s ease;

    &::placeholder { color: rgba(241, 245, 236, 0.55); }

    &:focus {
      background: var(--cristal-fuerte);
      border-color: var(--oro-300);
      box-shadow: 0 0 0 3px rgba(229, 195, 101, 0.22);
    }

    &:-webkit-autofill {
      -webkit-text-fill-color: var(--crema);
      box-shadow: 0 0 0 1000px rgba(31, 53, 42, 0.95) inset;
      caret-color: var(--crema);
    }
  }
`;

const Options = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin: 2px 0 24px;
  font-size: 13px;

  .remember {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--texto-suave);
    cursor: pointer;
    font-size: 13px;
  }

  input { accent-color: var(--oro-300); }

  a {
    color: var(--oro-200);
    text-decoration: none;
    font-weight: 600;
    &:hover { text-decoration: underline; }
  }
`;

const PrimaryButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 18px;
  color: var(--verde-900);
  font-weight: 600;
  font-size: 16px;
  background: linear-gradient(135deg, var(--oro-200), var(--oro-400));
  border: 1px solid rgba(255, 235, 172, 0.55);
  border-radius: 16px;
  box-shadow: 0 10px 24px rgba(197, 149, 55, 0.3);
  cursor: pointer;
  transition: 0.25s ease;

  span { transition: transform 0.25s ease; }

  &:hover {
    transform: translateY(-2px);
    filter: brightness(1.06);
    span { transform: translateX(4px); }
  }
  &:active { transform: scale(0.98); }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Footer = styled.p`
  margin: 26px 0 0;
  text-align: center;
  color: var(--texto-suave);
  font-size: 14px;

  a {
    color: var(--oro-200);
    font-weight: 700;
    text-decoration: none;
    &:hover { text-decoration: underline; }
  }
`;

const ErrorMessage = styled.p`
  margin: 0 0 18px;
  padding: 12px 14px;
  font-size: 14px;
  color: var(--error-texto);
  background: var(--error-fondo);
  border: 1px solid var(--error-borde);
  border-radius: 12px;
  animation: ${fadeIn} 0.3s ease both;
`;

function Form({ onLogin }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      // Enviar credenciales al backend
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ usuario, password }),
      });

      // Recuperar respuesta del servidor
      const datos = await respuesta.json();

      // Verificar autenticación
      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      // Guardar usuario autenticado en React
      if (onLogin) onLogin({ ...datos.usuario, token: datos.token });
    } catch (err) {
      setError(err.message || "No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <GlobalStyle />
      <Page>
        <GlassCard>
          <Hero>
            <Logo>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path
                  d="M39 9C20 9 9 18 9 31c0 5 4 8 9 8 13 0 22-11 21-30Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M12 36 32 17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <span>{NOMBRE_APP}</span>
            </Logo>

            <HeroArtwork src={logoNutrivia} alt="Logotipo de Nutrivia" />

            <HeroContent>
              <HeroTitle>Tu bienestar, de forma natural.</HeroTitle>
              <HeroDescription>
                Planes de alimentación, seguimiento y citas en un solo lugar.
              </HeroDescription>
              <Chips>
                <Chip>🥗 Planes</Chip>
                <Chip>📈 Seguimiento</Chip>
                <Chip>📅 Citas</Chip>
              </Chips>
            </HeroContent>
          </Hero>

          <FormSide>
            <Header>
              <h1>Bienvenido</h1>
              <p>Inicia sesión para continuar</p>
            </Header>

            <form onSubmit={handleSubmit}>
              <Field>
                <label htmlFor="usuario">Usuario</label>
                <input
                  type="text"
                  id="usuario"
                  name="usuario"
                  placeholder="Ingresa tu usuario"
                  autoComplete="username"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  required
                />
              </Field>

              <Field>
                <label htmlFor="password">Contraseña</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Field>

              <Options>
                <label className="remember">
                  <input type="checkbox" name="remember" />
                  Recordarme
                </label>
                <a href="#recuperar" onClick={(e) => e.preventDefault()}>
                  ¿Olvidaste tu contraseña?
                </a>
              </Options>

              {error && <ErrorMessage>{error}</ErrorMessage>}

              <PrimaryButton type="submit" disabled={cargando}>
                {cargando ? "Ingresando..." : "Iniciar sesión"}{" "}
                <span aria-hidden="true">→</span>
              </PrimaryButton>
            </form>

            <Footer>
              ¿No tienes una cuenta?{" "}
              <a href="#registro" onClick={(e) => e.preventDefault()}>
                Regístrate
              </a>
            </Footer>
          </FormSide>
        </GlassCard>
      </Page>
    </>
  );
}

export default Form;