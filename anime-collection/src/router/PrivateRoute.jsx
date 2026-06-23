// Componente que protege las rutas privadas de la aplicación
// Si el usuario no ha iniciado sesión, lo redirige automáticamente a la pantalla de login
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

// Redirección a Login para rutas privadas si no hay usuario logueado
const PrivateRoute = ({ children }) => {
  // Obtenemos los datos del usuario desde el store de Redux
  // Si userData es null significa que no hay sesión iniciada
  const userData = useSelector((state) => state.user.userData);

  // Si no hay usuario redirigimos al login
  // 'replace' evita que el usuario pueda volver atrás con el botón del navegador
  if (!userData) {
    return <Navigate to="/login" replace />;
  }

  // Si hay usuario mostramos la página solicitada
  return children;
};

export default PrivateRoute;