// Pantalla de inicio de sesión, con campos para correo electrónico y contraseña, y un botón para 
// iniciar sesión. También incluye un enlace para recuperar la contraseña y otro para registrarse 
// si el usuario no tiene cuenta.
// Muestra mensajes de error en caso de credenciales incorrectas o problemas de conexión con el 
// backend, utilizando un componente de Toast para notificaciones. 
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/userSlice';
import MainLayout from './MainLayout';
import './Login.css';
import Toast from '../components/Toast';
import BASE from '../api';

// Componente de inicio de sesión
const Login = () => {
  // Estados para manejar el correo, contraseña, mensajes de error y tipo de mensaje
  const [correo, setCorreo] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [toastType, setToastType] = useState('error');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Función para manejar el proceso de inicio de sesión
  const handleLogin = async () => {
    console.log('Intentando conectar a:', `${BASE}/api/login`);
    try {
      const res = await fetch(`${BASE}/api/login`, { // ← CAMBIADO
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contraseña })
      });

      const data = await res.json();

      if (res.ok) {
        dispatch(loginSuccess(data));
        navigate('/principal');
      } else {
        setToastType('error');
        setMensaje(data.error || 'Error en el login');
      }
    } catch (error) {
      setToastType('error');
      // Si hay un error de conexión, se muestra un mensaje específico
      setMensaje('No se puede conectar con el servidor. ¿Está encendido el backend?');
    }
  };

  return (
    <MainLayout>
      <div className="back-link">
        <Link to="/">{'< Iniciar sesión'}</Link>
      </div>

      <hr className="separator" />

      <h1>Iniciar sesión</h1>

      {/* Campo para el correo electrónico */}
      <input
        type="email"
        placeholder="Correo electrónico"
        className="input-field"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
      />

      {/* Campo para la contraseña */}
      <input
        type="password"
        placeholder="Contraseña"
        className="input-field"
        value={contraseña}
        onChange={(e) => setContraseña(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') handleLogin(); }}
      />

      {/* Botón para iniciar sesión */}
      <button className="btn login-btn" onClick={handleLogin}>
        INICIAR SESIÓN
      </button>

      {/* Enlace para recuperar la contraseña */}
      <p className="forgot-password">
        <Link to="/nuevacont">¿Olvidaste tu contraseña?</Link>
      </p>
      <Toast
        message={mensaje}
        type={toastType}
        onClose={() => setMensaje('')}
      />
    </MainLayout>
  );
};

export default Login;
