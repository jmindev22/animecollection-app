// Pantalla de inicio principal después del login, con opciones para navegar a otras secciones y un botón de logout.
// Muestra el avatar del usuario (o un icono genérico si no tiene) y un mensaje de bienvenida con su nickname.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout as logoutAction } from '../store/userSlice';
import MainLayout from './MainLayout';
import './Principal.css';
import logo from '../assets/logo.png';
import iconMisAnime from '../assets/iconMisAnime.png';
import iconSearch2 from '../assets/iconSearch2.png';
import iconSetting from '../assets/iconSetting.png';
import iconStats from '../assets/iconStats.png';
import iconLogout from '../assets/logout.png';
import mainPrincipal from '../assets/mainPrincipal.png';
import BottomNav from '../components/BottomNav';

const Principal = () => {
  // Obtener datos del usuario desde el store de Redux
  const user = useSelector((state) => state.user.userData);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  // Si el usuario no tiene nickname, mostrar "Invitado"
  let nombreAMostrar = "Invitado";
  if (user) {
    nombreAMostrar = user.nickname;
  }

  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/');
  };

  return (
    <MainLayout>
      <div className="principal-page">
        <div className="principal-content">

          {/* Avatar arriba a la izquierda */}
          <div className="avatar-container-principal" onClick={() => navigate('/usuario')}>
            {user && user.avatar ? (
              <img src={user.avatar} alt="Avatar" className="avatar-principal-img" />
            ) : (
              <span className="avatar-principal-placeholder">👤</span>
            )}
          </div>

          {/* Botón de Logout */}
          <div className="logout-container" onClick={() => setMostrarConfirmacion(true)}>
            <img src={iconLogout} alt="Cerrar sesión" className="logout-icon" />
          </div>

          {/* Logo superior */}
          <img src={logo} alt="Logo" className="logo-mini" />

          <h2 className="welcome-text">Hola, {nombreAMostrar}</h2>
          <p className="welcome-sub">¡Bienvenido a AnimeCollection!</p>
          <img src={mainPrincipal} alt="Imagen central" className="mainPrincipal" />

          {/* Grid de opciones 2x2 */}
          <div className="cuadros-container">
            <Link to="/misanime" className="cuadro-link">
              <div className="cuadro">
                <img src={iconMisAnime} alt="Mis Anime" className="cuadro-img" />
                <span>Mis Anime</span>
              </div>
            </Link>

            {/* Otras opciones */}
            <Link to="/estadisticas" className="cuadro-link">
              <div className="cuadro">
                <img src={iconStats} alt="Estadísticas" className="cuadro-img" />
                <span>Estadísticas</span>
              </div>
            </Link>

            <Link to="/busqueda" className="cuadro-link">
              <div className="cuadro">
                <img src={iconSearch2} alt="Búsqueda" className="cuadro-img" />
                <span>Búsqueda</span>
              </div>
            </Link>

            <Link to="/ajustes" className="cuadro-link">
              <div className="cuadro">
                <img src={iconSetting} alt="Ajustes" className="cuadro-img" />
                <span>Ajustes</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Modal de confirmación de logout */}
        {mostrarConfirmacion && (
          <div className="logout-overlay">
            <div className="logout-modal">
              <h3>¿Cerrar sesión?</h3>
              <p>¿Seguro que quieres salir de tu cuenta?</p>
              <div className="logout-modal-botones">
                <button className="logout-modal-cancelar" onClick={() => setMostrarConfirmacion(false)}>
                  Cancelar
                </button>
                <button className="logout-modal-confirmar" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </div>
            </div>
          </div>
        )}
        <BottomNav />
      </div>
    </MainLayout>
  );
};

export default Principal;