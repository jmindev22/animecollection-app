// Componente de diseño principal que envuelve todas las páginas, con un diseño móvil centrado y un fondo oscuro
// Se encarga de aplicar estilos globales y proporcionar una estructura consistente para todas las páginas de la aplicación
import './MainLayout.css';

const MainLayout = ({ children }) => {
  return (
    // Contenedor global con fondo oscuro y diseño centrado para móviles
    <div className="global-page-container">
      <div className="mobile-card">
        {children}
      </div>
    </div>
  );
};

export default MainLayout;