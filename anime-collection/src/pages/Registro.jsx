// Pantalla de registro para nuevos usuarios, con validación de campos y mensajes de error/success usando Toast.
// Muestra un formulario con campos para nickname, correo y contraseña, y un botón para registrar la cuenta. 
// También incluye un enlace para volver al login.
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import MainLayout from '../pages/MainLayout';
import Toast from '../components/Toast';
import './Registro.css';
import BASE from '../api';

function Registro() {
  // Estado para manejar los datos del formulario, mensajes y tipo de toast
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nickname: '',
    correo: '',
    contraseña: ''
  });
  const [mensaje, setMensaje] = useState('');
  const [toastType, setToastType] = useState('error');

  // Función para actualizar el estado del formulario cuando el usuario escribe en los campos
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Función para mostrar mensajes de error o éxito usando el componente Toast
  const mostrarMensaje = (texto, tipo) => {
    setToastType(tipo);
    setMensaje(texto);
  };

  // Función para manejar el registro del usuario, con validación de campos y comunicación con el backend
  const handleRegistro = async () => {
    if (!formData.nickname.trim() || !formData.correo.trim() || !formData.contraseña) {
      mostrarMensaje('Completa todos los campos antes de registrar', 'error');
      return;
    }
    // Validación básica de formato de correo electrónico
    try {
      const res = await fetch(`${BASE}/api/register`, { // ← CAMBIADO
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      // Si la respuesta es exitosa, muestra un mensaje de éxito y redirige al login después de 2 segundos
      if (res.ok) {
        mostrarMensaje('¡Cuenta creada con éxito!', 'success');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        mostrarMensaje(data.error || 'Error al registrar', 'error');
      }
    } catch {
      mostrarMensaje('Error de conexión con el servidor', 'error');
    }
  };

  return (
    <MainLayout>
      <div className="back-link">
        <Link to="/">{'< Registro'}</Link>
      </div>

      <hr className="separator" />

      <h1>Crea una nueva cuenta</h1>
      {/* Formulario de registro con campos para nickname, correo y contraseña, y un botón para registrar la cuenta */}
      <input
        name="nickname"
        type="text"
        placeholder="Nombre de usuario"
        className="input-field"
        value={formData.nickname}
        onChange={handleChange}
      />

      <input
        name="correo"
        type="email"
        placeholder="Correo electrónico"
        className="input-field"
        value={formData.correo}
        onChange={handleChange}
      />

      <input
        name="contraseña"
        type="password"
        placeholder="Contraseña"
        className="input-field"
        value={formData.contraseña}
        onChange={handleChange}
        onKeyDown={(e) => { if (e.key === 'Enter') handleRegistro(); }}
      />

      <button className="btn registro-btn" onClick={handleRegistro}>
        REGISTRAR NUEVA CUENTA
      </button>

      <p className="login-text">
        ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
      </p>

      <Toast
        message={mensaje}
        type={toastType}
        onClose={() => setMensaje('')}
      />
    </MainLayout>
  );
}

export default Registro;