// Pantalla de ajustes de la aplicación
// Permite al usuario modificar su nickname y correo, cambiar su contraseña y activar o desactivar el modo oscuro
import React, { useContext, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ThemeContext } from '../modo/Tema';
import MainLayout from './MainLayout';
import { updateUser } from '../store/userSlice';
import './Ajustes.css';
import BottomNav from '../components/BottomNav';
import BASE from '../api';

const Ajustes = () => {
  // Obtenemos el estado del tema y la función para cambiarlo desde el contexto global
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  
  // Obtenemos los datos del usuario logueado desde Redux
  const user = useSelector((state) => state.user.userData);
  const dispatch = useDispatch();

  // Estado del formulario de edición de perfil
  const [profileForm, setProfileForm] = useState(() => {
    if (user) return { nickname: user.nickname, email: user.correo };
    return { nickname: '', email: '' };
  });

  // Estado del formulario de cambio de contraseña
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  
  // Mensajes de feedback para cada formulario por separado
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  // Envía los cambios de nickname y correo al servidor
  const handleProfileUpdate = async () => {
    setMessage('');

    // Validamos que los campos no estén vacíos
    if (!profileForm.nickname.trim() || !profileForm.email.trim()) {
      setMessage('Completa usuario y correo antes de guardar.');
      return;
    }

    try {
      const response = await fetch(`${BASE}/api/usuario/actualizar/${user.id_usuario}`, { // ← CAMBIADO
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: profileForm.nickname, email: profileForm.email })
      });

      const data = await response.json();
      // Si el servidor responde con error lo mostramos
      if (!response.ok) {
        setMessage(data.error || 'No se pudo actualizar el perfil');
        return;
      }

      // Si todo fue bien actualizamos Redux con los nuevos datos
      dispatch(updateUser({ nickname: profileForm.nickname, correo: profileForm.email }));
      setMessage('Perfil actualizado correctamente');
    } catch {
      setMessage('Error de conexión con el servidor');
    }
  };

  // Envía el cambio de contraseña al servidor
  const handlePasswordUpdate = async () => {
    setPasswordMessage('');

    // Validamos que ambos campos estén rellenos
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordMessage('Ingresa la contraseña actual y la nueva.');
      return;
    }

    try {
      const response = await fetch(`${BASE}/api/password/change/${user.id_usuario}`, { // ← CAMBIADO
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      const data = await response.json();
      // Si el servidor responde con error lo mostramos
      if (!response.ok) {
        setPasswordMessage(data.error || 'No se pudo cambiar la contraseña');
        return;
      }

      // Si todo fue bien limpiamos el formulario y mostramos confirmación
      setPasswordMessage(data.mensaje || 'Contraseña actualizada correctamente');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch {
      setPasswordMessage('Error de conexión con el servidor');
    }
  };

  // Si aún no hay datos del usuario mostramos un mensaje de carga
  if (!user) {
    return (
      <MainLayout>
        <div className="usuario-page">
          <div className="usuario-header"><h2>Ajustes</h2></div>
          <div className="ajustes-card">Cargando datos de usuario...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="ajustes-page">
        <div className="ajustes-content">

          {/* Formulario de edición de nickname y correo */}
          <div className="ajustes-card">
            <h3>Editar perfil</h3>
            <label>Nombre de usuario</label>
            <input
              type="text"
              className="input-field"
              value={profileForm.nickname}
              onChange={(e) => setProfileForm({ ...profileForm, nickname: e.target.value })}
            />
            <label>Correo electronico</label>
            <input
              type="email"
              className="input-field"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            />
            <button className="btn registro-btn" onClick={handleProfileUpdate}>
              Guardar cambios
            </button>
            {/* Mensaje de feedback del formulario de perfil */}
            {message && <p className="ajustes-message">{message}</p>}
          </div>

          {/* Formulario de cambio de contraseña */}
          <div className="ajustes-card">
            <h3>Cambiar contraseña</h3>
            <label>Contraseña actual</label>
            <input
              type="password"
              className="input-field"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            />
            <label>Nueva contraseña</label>
            <input
              type="password"
              className="input-field"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            />
            <button className="btn registro-btn" onClick={handlePasswordUpdate}>
              Cambiar contraseña
            </button>
            {/* Mensaje de feedback del formulario de contraseña */}
            {passwordMessage && <p className="ajustes-message">{passwordMessage}</p>}
          </div>

          {/* Interruptor de modo oscuro */}
          <div className="ajustes-card">
            <span className="info-label">Modo Oscuro</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={isDarkMode}
                onChange={toggleTheme}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        <BottomNav />
      </div>
    </MainLayout>
  );
};

export default Ajustes;
