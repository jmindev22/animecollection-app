// Pantalla de los animes del usuario, con opciones para filtrar, ordenar, actualizar estado y puntuación, marcar como favorito y eliminar de la lista
// Muestra un encabezado fijo con el título y los controles de filtrado/ordenamiento, y una lista desplazable de animes debajo. 
// Cada anime tiene su imagen, nombre, selectores para estado y puntuación, y botones 
// para marcar como favorito o eliminar. Al eliminar, se muestra una confirmación antes de proceder.
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import MainLayout from './MainLayout';
import BottomNav from '../components/BottomNav';
import AnimeDetailModal from '../components/AnimeDetailModal';
import './MisAnime.css';
import BASE from '../api'; 

const MisAnime = () => {
  // Estado de la lista de animes del usuario
  const [misAnimes, setMisAnimes] = useState([]);
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Estados de filtrado y ordenamiento
  const [filtro, setFiltro] = useState('todos');
  const [orden, setOrden] = useState('estado');
  const [animeAEliminar, setAnimeAEliminar] = useState(null);

  // Estado para indicar si se están cargando los datos
  const [cargando, setCargando] = useState(false);

  // Usuario actual obtenido del store de Redux
  const user = useSelector((state) => state.user.userData);

  // Obtiene la biblioteca de animes del usuario desde el servidor
  const cargarDatos = () => {
    if (user) {
      setCargando(true);
      fetch(`${BASE}/api/biblioteca/${user.id_usuario}`)
        .then(res => res.json())
        .then(data => {
          setMisAnimes(data);
          setCargando(false);
        })
        .catch(() => setCargando(false));
    }
  };

  const openAnimeDetail = async (anime) => {
    if (!anime?.mal_id) return;
    setDetailError('');
    setDetailLoading(true);

    try {
      const response = await fetch(`https://api.jikan.moe/v4/anime/${anime.mal_id}`);
      const data = await response.json();
      if (data && data.data) {
        setSelectedAnime(data.data);
      } else {
        setDetailError('No se pudieron cargar los detalles.');
      }
    } catch (error) {
      setDetailError('Error de conexión al cargar los detalles.');
    } finally {
      setDetailLoading(false);
    }
  };

  // Carga los datos al montar el componente o cuando el usuario cambia
  useEffect(() => {
    cargarDatos();
  }, []);

  // Actualiza un campo específico de un anime en la biblioteca
  const actualizarAnime = (id_biblioteca, columna, valor) => {
    // Convertir a número si es puntuación o favorito
    let valorFinal = (columna === 'puntuacion_personal' || columna === 'favorito') ? Number(valor) : valor;

    // Actualizar estado localmente para feedback inmediato
    setMisAnimes(prevAnimes =>
      prevAnimes.map(a => a.id_biblioteca === id_biblioteca ? { ...a, [columna]: valorFinal } : a)
    );

    // Enviar actualización al servidor
    fetch(`${BASE}/api/biblioteca/update/${id_biblioteca}`, { // ← CAMBIADO
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columna, valor: valorFinal })
    });
  };

  // Elimina un anime de la biblioteca con confirmación
  const eliminarAnime = (id_biblioteca) => setAnimeAEliminar(id_biblioteca);

  const confirmarEliminar = () => {
    fetch(`${BASE}/api/biblioteca/delete/${animeAEliminar}`, { method: 'DELETE' }) // ← CAMBIADO
      .then(res => {
        if (res.ok) setMisAnimes(prev => prev.filter(a => a.id_biblioteca !== animeAEliminar));
      });
    setAnimeAEliminar(null);
  };

  // Filtra y ordena la lista según los criterios actuales
  const procesarLista = () => {
    let lista = [...misAnimes];

    if (filtro !== 'todos') {
      lista = filtro === 'favoritos'
        ? lista.filter(a => a.favorito === 1)
        : lista.filter(a => a.estado === filtro);
    }

    // Aplicar ordenamiento
    lista.sort((a, b) => {
      if (orden === 'nota') return b.puntuacion_personal - a.puntuacion_personal;
      if (orden === 'nombre') return a.nombre.localeCompare(b.nombre);
      if (orden === 'estado') {
        const prioridad = { 'viendo': 1, 'pendiente': 2, 'completado': 3, 'abandonado': 4 };
        return prioridad[a.estado] - prioridad[b.estado];
      }
      return 0;
    });
    return lista;
  };
  // Calcular lista filtrada y ordenada
  const animesMostrados = procesarLista();

  return (
    <MainLayout>
      <div className="misanime-container">
        {/* ENCABEZADO Y FILTROS (fijos en la parte superior) */}
        <div className="misanime-fixed-header">
          <div className="misanime-header">
            <div style={{ width: '30px' }}></div>
            <h2>Mi Lista</h2>
            <div style={{ width: '30px' }}></div>
          </div>

          <div className="controls-section">
            {/* Filtros por estado */}
            <div className="filter-bar">
              <button className={filtro === 'todos' ? 'active' : ''} onClick={() => setFiltro('todos')}>Todos</button>
              <button className={filtro === 'viendo' ? 'active' : ''} onClick={() => setFiltro('viendo')}>Viendo</button>
              <button className={filtro === 'pendiente' ? 'active' : ''} onClick={() => setFiltro('pendiente')}>Pendientes</button>
              <button className={filtro === 'completado' ? 'active' : ''} onClick={() => setFiltro('completado')}>Terminados</button>
              <button className={filtro === 'abandonado' ? 'active' : ''} onClick={() => setFiltro('abandonado')}>Abandonados</button>
              <button className={filtro === 'favoritos' ? 'active' : ''} onClick={() => setFiltro('favoritos')}>★</button>
            </div>

            {/* Selector de ordenamiento */}
            <div className="sort-container">
              <label>Ordenar por:</label>
              <select value={orden} onChange={(e) => setOrden(e.target.value)} className="sort-select">
                <option value="estado">Estado (Viendo primero)</option>
                <option value="nombre">Nombre (A-Z)</option>
                <option value="nota">Mejor Nota</option>
              </select>
            </div>
          </div>
        </div>

        {/* LISTA CON SCROLL (área desplazable) */}
        <div className="misanime-scroll-area">
          {cargando && <p style={{ textAlign: 'center', color: 'var(--muted-text)', marginTop: '20px' }}>Cargando tu lista...</p>}
          {animesMostrados.length > 0 ? (
            animesMostrados.map((anime) => (
              <div key={anime.id_biblioteca} className="anime-row">
                {/* Imagen del anime */}
                <img
                  src={anime.imagen_url}
                  className="anime-mini-img"
                  alt={anime.nombre}
                  onClick={() => openAnimeDetail(anime)}
                  style={{ cursor: 'pointer' }}
                />

                {/* Información y selectores */}
                <div className="anime-row-info">
                  <h3 onClick={() => openAnimeDetail(anime)} style={{ cursor: 'pointer' }}>{anime.nombre}</h3>
                  <div className="anime-row-selectors">
                    {/* Selector de estado */}
                    <select
                      className="select-status"
                      value={anime.estado}
                      onChange={(e) => actualizarAnime(anime.id_biblioteca, 'estado', e.target.value)}
                    >
                      <option value="viendo">Viendo</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="completado">Terminado</option>
                      <option value="abandonado">Abandonado</option>
                    </select>

                    {/* Selector de puntuación personal */}
                    <select
                      className="select-score"
                      value={Number(anime.puntuacion_personal) || 0}
                      onChange={(e) => actualizarAnime(anime.id_biblioteca, 'puntuacion_personal', e.target.value)}
                    >
                      <option value="0">Nota: -</option>
                      {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>
                {/* Contador de capítulos */}
                <div className="capitulo-counter">
                  <button onClick={() => {
                    if (anime.capitulo_actual > 0) {
                      actualizarAnime(anime.id_biblioteca, 'capitulo_actual', anime.capitulo_actual - 1);
                    }
                  }}>-</button>
                  <input
                    type="number"
                    min="0"
                    value={anime.capitulo_actual}
                    onChange={(e) => {
                      const valor = Number(e.target.value);
                      if (valor >= 0) {
                        actualizarAnime(anime.id_biblioteca, 'capitulo_actual', valor);
                      }
                    }}
                  />
                  <button onClick={() => actualizarAnime(anime.id_biblioteca, 'capitulo_actual', anime.capitulo_actual + 1)}>+</button>
                </div>
                {/* Botones de favorito y eliminar */}
                <div className="action-buttons">
                  <button
                    className={`star-btn ${anime.favorito === 1 ? 'is-fav' : ''}`}
                    onClick={() => actualizarAnime(anime.id_biblioteca, 'favorito', anime.favorito === 1 ? 0 : 1)}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  </button>
                  <button className="delete-icon-btn" onClick={() => eliminarAnime(anime.id_biblioteca)}>🗑️</button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No hay animes aquí.</p>
          )}
        </div>
        {/* Modal de confirmación para eliminar un anime */}
        {animeAEliminar && (
          <div className="eliminar-overlay">
            <div className="eliminar-modal">
              <h3>¿Eliminar anime?</h3>
              <p>Se eliminará de tu lista permanentemente.</p>
              <div className="eliminar-modal-botones">
                <button className="eliminar-cancelar" onClick={() => setAnimeAEliminar(null)}>Cancelar</button>
                <button className="eliminar-confirmar" onClick={confirmarEliminar}>Eliminar</button>
              </div>
            </div>
          </div>
        )}

        <BottomNav />
      </div>

      {selectedAnime && (
        <AnimeDetailModal anime={selectedAnime} onClose={() => setSelectedAnime(null)} />
      )}
    </MainLayout>
  );
};

export default MisAnime;
