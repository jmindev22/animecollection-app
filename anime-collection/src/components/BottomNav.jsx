// Componente de navegación inferior compartido entre todas las pantallas internas
// Muestra 4 iconos de navegación: Inicio, Usuario, Búsqueda y Explorar
// Esta hecho en JSX porque sino da muchos problemas quedando diferentes en cada página
import { Link, useLocation } from 'react-router-dom';
import './BottomNav.css';
import iconHome from '../assets/iconHome.png';
import iconLineas from '../assets/iconLineas.png';
import iconSearch from '../assets/iconSearch.png';
import iconUser from '../assets/iconUser.png';

const BottomNav = () => {
  // Obtenemos la ruta actual para saber qué icono marcar como activo
  const { pathname } = useLocation();

  // Definición de los elementos de navegación con su ruta, icono y texto alternativo
  const items = [
    { to: '/principal', icon: iconHome,   alt: 'Home'     },
    { to: '/usuario',   icon: iconUser,   alt: 'Usuario'  },
    { to: '/busqueda',  icon: iconSearch, alt: 'Busqueda' },
    { to: '/explorar',  icon: iconLineas, alt: 'Explorar' },
  ];

  return (
    <div className="bottom-nav">
      {items.map((item) => {
        // Si la ruta actual coincide con la del item, añadimos la clase 'active-icon'
        let iconClass = '';
        if (pathname === item.to) {
          iconClass = 'active-icon';
        }

        return (
          // Cada icono es un enlace a su ruta correspondiente
          <Link key={item.to} to={item.to}>
            <img
              src={item.icon}
              alt={item.alt}
              className={iconClass}
            />
          </Link>
        );
      })}
    </div>
  );
};

export default BottomNav;