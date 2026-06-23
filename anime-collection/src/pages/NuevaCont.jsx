// Pantalla para restablecer la contraseña, con campos para nickname, correo y nueva contraseña. 
// Al enviar, se valida que los campos no estén vacíos y se hace una petición al backend para actualizar la contraseña. Se muestra un mensaje de éxito o error según corresponda, 
// y en caso de éxito se redirige al login después de unos segundos.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from './MainLayout';
import Toast from '../components/Toast';
import './Login.css';
import BASE from '../api';

const NuevaCont = () => {
  const [nickname, setNickname] = useState('');
  const [correo, setCorreo] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('');
  const navigate = useNavigate();

  // Función para manejar el restablecimiento de contraseña
  const handleResetPassword = async () => {
    setMensaje('');
    setTipoMensaje('');

    // Validar que los campos no estén vacíos
    if (!nickname.trim() || !correo.trim() || !contraseña) {
      setMensaje('Completa todos los campos para restablecer la contraseña.');
      setTipoMensaje('error');
      return;
    }

    // Realizar la petición al backend para restablecer la contraseña
    try {
      const response = await fetch(`${BASE}/api/password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, correo, contraseña })
      });

      const data = await response.json();

      // Manejar la respuesta del backend
      if (!response.ok) {
        setMensaje(data.error || 'No se pudo restablecer la contraseña');
        setTipoMensaje('error');
        return;
      }

      // Si el restablecimiento fue exitoso, mostrar mensaje y redirigir al login
      setMensaje('Contraseña restablecida correctamente. Ahora inicia sesión con tu nueva contraseña.');
      setTipoMensaje('success');
      setTimeout(() => navigate('/login'), 2800);
    } catch {
      setMensaje('Error de conexión con el servidor');
      setTipoMensaje('error');
    }
  };

  return (
    <MainLayout>
      <div className="back-link">
        <Link to="/login">{'< Volver al login'}</Link>
      </div>

      <hr className="separator" />

      <h1>Recuperar contraseña</h1>
      {/* Campos para nickname, correo y nueva contraseña */}
      <input
        type="text"
        className="input-field"
        placeholder="Nombre de usuario"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
      />

      <input
        type="email"
        className="input-field"
        placeholder="Correo electrónico"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
      />

      <input
        type="password"
        className="input-field"
        placeholder="Nueva contraseña"
        value={contraseña}
        onChange={(e) => setContraseña(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') handleResetPassword(); }}
      />

      <button className="btn login-btn" onClick={handleResetPassword}>
        Restablecer contraseña
      </button>

      <Toast message={mensaje} type={tipoMensaje} />
    </MainLayout>
  );
};

export default NuevaCont;