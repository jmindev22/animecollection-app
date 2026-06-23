// Componente modal que permite al usuario elegir su avatar
// Se abre desde la pantalla de perfil (Usuario.jsx) al pulsar sobre el círculo del avatar
// Carga los 24 personajes más populares de anime desde la API de Jikan
// Recibe 'onSelect' para aplicar el avatar elegido y 'onClose' para cerrar el modal
import { useState, useEffect } from 'react';
import './AvatarSelector.css';

const AvatarSelector = ({ onSelect, onClose }) => {
  // Lista de personajes cargados desde la API
  const [personajes, setPersonajes] = useState([]);
  // Estado de carga mientras se obtienen los personajes
  const [cargando, setCargando] = useState(true);

  // Carga de los personajes más populares de Jikan
  useEffect(() => {
    const cargarPersonajes = async () => {
      try {
        const response = await fetch('https://api.jikan.moe/v4/top/characters?limit=24');
        const data = await response.json();

        // Si la API devuelve datos los guardamos, si no dejamos la lista vacía
        let listaPersonajes = [];
        if (data.data) {
          listaPersonajes = data.data;
        }

        setPersonajes(listaPersonajes);
      } catch (error) {
        console.error('Error cargando personajes:', error);
      } finally {
        // Tanto si funciona como si falla, quitamos el estado de carga
        setCargando(false);
      }
    };
    // Llamamos a la función de carga al montar el componente
    cargarPersonajes();
  }, []);

  return (
    // El overlay cubre toda la pantalla (si pulsas fuera del modal lo cierra)
    <div className="avatar-overlay" onClick={onClose}>
      {/* El modal se centra y contiene la lista de personajes */}
      <div className="avatar-modal" onClick={(e) => e.stopPropagation()}>

        {/* Cabecera del modal con título y botón de cierre */}
        <div className="avatar-modal-header">
          <h3>Elige tu avatar</h3>
          <button className="avatar-close-btn" onClick={onClose}>×</button>
        </div>

        {/* Mientras cargan los personajes mostramos un texto de espera */}
        {cargando && (
          <p className="avatar-cargando">Cargando personajes...</p>
        )}

        {/* Grid de personajes (solo visible cuando la carga ha terminado)*/}
        {!cargando && (
          <div className="avatar-grid">
            {personajes.map((personaje) => (
              // Al pulsar un personaje llamamos a onSelect con la URL de su imagen
              <div
                key={personaje.mal_id}
                className="avatar-grid-item"
                onClick={() => onSelect(personaje.images.jpg.image_url)}
              >
                <img
                  src={personaje.images.jpg.image_url}
                  alt={personaje.name}
                />
                {/* Nombre del personaje debajo de la imagen */}
                <p>{personaje.name}</p>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default AvatarSelector;