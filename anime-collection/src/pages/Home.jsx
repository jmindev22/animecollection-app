// Pantalla de Home, con bienvenida, logo y botones para registro e inicio de sesión
// Muestra el boton de registro e inicio de sesión, y un mensaje de bienvenida
import MainLayout from './MainLayout'; 
import logo from '../assets/logo.png';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <MainLayout>
      {/* Añadimos este div para que controle el centrado de todo */}
      <div className="home-content">
        <img src={logo} className="logo" alt="Logo" />
        
        <h1>Bienvenido a AnimeCollection</h1>
        {/* Este mensaje se muestra debajo del título, con un tamaño de fuente más pequeño */}
        <p className="subtitle">
          Registra tus series, guarda tus favoritas y encuentra nuevos anime.
        </p>
        
        <div className="button-container">
          <Link to="/registro">
            <button className="btn registro">REGISTRO</button>
          </Link>
          <Link to="/login">
            <button className="btn login">INICIAR SESIÓN</button>
          </Link>
        </div>
      </div>
    </MainLayout>
  );
};

export default Home;
