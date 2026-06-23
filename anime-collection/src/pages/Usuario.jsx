// Pantalla de perfil de usuario con opción de editar datos y seleccionar avatar. 
// Se muestra el avatar elegido o un icono por defecto si no hay avatar. 
// Al hacer clic en el avatar, se abre un selector para elegir uno nuevo. 
// Se pueden editar el nickname y el email, y guardar los cambios que se reflejan en la base de datos y en el estado global.
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser, updateAvatar } from '../store/userSlice';
import MainLayout from './MainLayout';
import AvatarSelector from '../components/AvatarSelector';
import Toast from '../components/Toast';
import './Usuario.css';
import BottomNav from '../components/BottomNav';
import BASE from '../api';

const Usuario = () => {
  const user = useSelector((state) => state.user.userData);
  const dispatch = useDispatch();

  // Estados locales para manejar edición, selector de avatar y mensajes
  const [isEditing, setIsEditing] = useState(false);
  const [mostrarAvatarSelector, setMostrarAvatarSelector] = useState(false);
  const [formData, setFormData] = useState({ nickname: '', email: '' });
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('success');

  // Cargar datos del usuario en el formulario al montar el componente o cuando el usuario cambie
  useEffect(() => {
    if (user) {
      setFormData({ nickname: user.nickname || '', email: user.correo || '' });
    }
  }, [user]);

  // Función para manejar la selección de un nuevo avatar
  const handleSeleccionarAvatar = (url) => {
    dispatch(updateAvatar(url));
    setMostrarAvatarSelector(false);
  };

  // Función para guardar los cambios de perfil en la base de datos y actualizar el estado global
  const handleSave = async () => {
    try {
      const response = await fetch(`${BASE}/api/usuario/actualizar/${user.id_usuario}`, { // ← CAMBIADO
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: formData.nickname, email: formData.email })
      });

      if (response.ok) {
        dispatch(updateUser({ ...user, nickname: formData.nickname, correo: formData.email }));
        setIsEditing(false);
        setTipoMensaje('success');
        setMensaje('Datos actualizados con éxito');
      } else {
        const data = await response.json();
        setTipoMensaje('error');
        setMensaje(data.error || 'Error al actualizar');
      }
    } catch (error) {
      setTipoMensaje('error');
      setMensaje('Error de conexión al actualizar perfil');
    }
  };

  // Si el usuario no ha sido cargado aún, mostrar un mensaje de carga
  if (!user) {
    return <MainLayout><div className="usuario-page">Cargando perfil...</div></MainLayout>;
  }

  return (
    <MainLayout>
      <div className="usuario-page">
        <div className="usuario-header">
          <h2>Mi Perfil</h2>
        </div>
        {/* Sección de perfil con avatar, información y acciones de edición */}
        <div className="profile-content">
          <div className="avatar-section">
            <div className="avatar-circle" onClick={() => setMostrarAvatarSelector(true)}>
              {user.avatar
                ? <img src={user.avatar} alt="Avatar" className="avatar-img" />
                : <span className="avatar-placeholder">👤</span>
              }
            </div>
            <h3>{user.nickname}</h3>
          </div>
          {/* Información del usuario con opción de editar si se está en modo edición */}
          <div className="info-container">
            <div className="info-card">
              <span className="info-label">Nickname</span>
              {isEditing
                ? <input className="edit-input" value={formData.nickname} onChange={(e) => setFormData({ ...formData, nickname: e.target.value })} />
                : <span className="info-value">{user.nickname}</span>
              }
            </div>

            <div className="info-card">
              <span className="info-label">Email</span>
              {isEditing
                ? <input className="edit-input" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                : <span className="info-value">{user.correo}</span>
              }
            </div>
          </div>
          {/* Botones para editar o guardar cambios dependiendo del estado de edición */}
          <div className="profile-actions">
            {isEditing ? (
              <>
                <button className="edit-btn" onClick={handleSave}>Guardar Cambios</button>
                <button className="pass-btn" onClick={() => setIsEditing(false)}>Cancelar</button>
              </>
            ) : (
              <button className="edit-btn" onClick={() => setIsEditing(true)}>Editar Perfil</button>
            )}
          </div>
        </div>
        
        {/* Mostrar el selector de avatar si el estado lo indica */}
        {mostrarAvatarSelector && (
          <AvatarSelector
            onSelect={handleSeleccionarAvatar}
            onClose={() => setMostrarAvatarSelector(false)}
          />
        )}

        <BottomNav />
      </div>
      <Toast message={mensaje} type={tipoMensaje} onClose={() => setMensaje('')} />
    </MainLayout>
  );
};

export default Usuario;