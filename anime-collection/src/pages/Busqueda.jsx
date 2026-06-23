// Pantalla de búsqueda de anime
// Permite buscar animes por nombre usando la API de Jikan (MyAnimeList)
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import MainLayout from './MainLayout';
import Toast from '../components/Toast';
import BottomNav from '../components/BottomNav';
import AnimeDetailModal from '../components/AnimeDetailModal';
import './Busqueda.css';
import BASE from '../api';

const Busqueda = () => {
  // Texto que el usuario escribe en la barra de búsqueda
  const [query, setQuery] = useState('');
  // Resultados devueltos por la API al buscar
  const [resultados, setResultados] = useState([]);
  // Indica si hay una búsqueda en curso
  const [cargando, setCargando] = useState(false);
  // Mensaje y tipo del toast de confirmación al añadir un anime
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState('');
  const [toastType, setToastType] = useState('success');
  // Anime seleccionado para mostrar en el modal de detalle
  const [selectedAnime, setSelectedAnime] = useState(null);
  // Controla si ya se ha realizado al menos una búsqueda (para ocultar los trending)
  const [searchPerformed, setSearchPerformed] = useState(false);
  // Lista de animes populares de la temporada actual
  const [trending, setTrending] = useState([]);
  // Estado de carga de los trending
  const [trendingLoading, setTrendingLoading] = useState(false);
  // Mensaje de error al cargar los trending
  const [trendingError, setTrendingError] = useState('');
  // Se usa para mostrar el tick verde y evitar duplicados
  const [userLibraryMalIds, setUserLibraryMalIds] = useState(new Set());
  // Indica si la biblioteca del usuario ya se ha cargado
  // Se usa para que el trending espere a tener los IDs antes de cargar
  const [bibliotecaCargada, setBibliotecaCargada] = useState(false);

  // Datos del usuario logueado
  const user = useSelector((state) => state.user.userData);
  const navigate = useNavigate();

  // Al montar el componente cargamos los IDs de los animes que ya tiene el usuario
  // para saber cuáles mostrar con tick verde
  useEffect(() => {
    if (user) {
      fetch(`${BASE}/api/biblioteca/${user.id_usuario}`)
        .then(res => res.json())
        .then(data => {
          const malIds = new Set(data.map(anime => anime.mal_id));
          setUserLibraryMalIds(malIds);
          // Marcamos que la biblioteca ya cargó para que el trending pueda arrancar
          setBibliotecaCargada(true);
        })
        .catch(err => {
          console.error('Error cargando biblioteca:', err);
          // Aunque falle dejamos cargar el trending igualmente
          setBibliotecaCargada(true);
        });
    }
  }, [user]);

  // Carga el top 10 de animes de la temporada actual desde Jikan
  const fetchTrendingAnime = async () => {
    setTrendingLoading(true);
    setTrendingError('');

    try {
      const response = await fetch('https://api.jikan.moe/v4/seasons/now');
      const data = await response.json();

      // Eliminamos duplicados por mal_id y limitamos a 10 resultados
      if (data && data.data) {
        const unique = [];
        const seen = new Set();
        for (const anime of data.data) {
          if (!seen.has(anime.mal_id)) {
            seen.add(anime.mal_id);
            unique.push(anime);
          }
          if (unique.length === 10) break;
        }
        setTrending(unique);
      } else {
        setTrendingError('No se pudieron cargar los animes populares de temporada.');
      }
    } catch (error) {
      setTrendingError('Error de conexión al cargar los animes populares de temporada.');
    } finally {
      setTrendingLoading(false);
    }
  };

  // Cargamos los trending solo cuando la biblioteca ya se ha cargado
  // Así evitamos dos peticiones seguidas a Jikan que superarían el límite de la API
  useEffect(() => {
    if (bibliotecaCargada) {
      fetchTrendingAnime();
    }
  }, [bibliotecaCargada]);

  // Realiza la búsqueda en la API de Jikan con el texto introducido
  const buscarAnime = async (searchTerm = query) => {
    const queryText = searchTerm.trim();
    if (!queryText) return;

    setQuery(queryText);
    setSearchPerformed(true);
    setCargando(true);
    try {
      const response = await fetch(`https://api.jikan.moe/v4/anime?q=${queryText}&limit=10`);
      const data = await response.json();
      setResultados(data.data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  // Abre el modal de detalle para el anime seleccionado
  const openAnimeDetail = (anime) => setSelectedAnime(anime);
  // Cierra el modal de detalle
  const closeAnimeDetail = () => setSelectedAnime(null);

  // Añade un anime a la biblioteca del usuario
  // Si ya está en la biblioteca muestra un aviso y no lo añade de nuevo
  const agregarALista = async (anime) => {
    if (!user || !user.id_usuario) {
      setToastType('error');
      setMensajeConfirmacion('Debes iniciar sesión para guardar animes');
      return;
    }

    // Comprobamos si el anime ya está en la biblioteca
    if (userLibraryMalIds.has(anime.mal_id)) {
      setToastType('error');
      setMensajeConfirmacion('Este anime ya está en tu lista');
      return;
    }

    const nuevoAnime = {
      id_usuario: user.id_usuario,
      mal_id: anime.mal_id,
      nombre: anime.title,
      imagen_url: anime.images.jpg.image_url,
      puntuacion: anime.score || 0
    };

    try {
      const response = await fetch(`${BASE}/api/biblioteca/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoAnime)
      });

      if (response.ok) {
        setToastType('success');
        setMensajeConfirmacion(`${anime.title} añadido a tu lista`);
        // Actualizamos el set localmente para que el botón cambie a tick verde al instante
        setUserLibraryMalIds(prev => new Set(prev).add(anime.mal_id));
      } else {
        setToastType('error');
        setMensajeConfirmacion('Error al añadir anime');
      }
    } catch (error) {
      setToastType('error');
      setMensajeConfirmacion('Error de conexión');
    }
  };

  return (
    <MainLayout>
      <div className="busqueda-page">
        {/* Área con scroll: contiene el buscador, los trending y los resultados */}
        <div className="content-scroll">
          <h1 className="header-title">Buscador</h1>

          {/* Barra de búsqueda con input y botón */}
          <div className="search-bar">
            <input
              type="text"
              placeholder="Buscar anime..."
              value={query}
              onChange={(e) => {
                const value = e.target.value;
                setQuery(value);
                // Si el usuario borra el texto volvemos a mostrar los trending
                if (!value.trim()) {
                  setSearchPerformed(false);
                  setResultados([]);
                }
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') buscarAnime(query); }}
            />
            <button onClick={() => buscarAnime(query)}>🔍</button>
          </div>

          {/* Top 10 de temporada — visible cuando no hay búsqueda activa */}
          {!searchPerformed && (
            <div className="trending-section">
              <div className="section-header">
                <div>
                  <h2>Top 10 más populares</h2>
                  <p className="section-subtitle">Los más populares de esta temporada</p>
                </div>
                {/* Botón para recargar los trending manualmente */}
                <button className="refresh-trending" onClick={fetchTrendingAnime}>Actualizar</button>
              </div>
              {/* Estados de carga, error y lista de trending */}
              {trendingLoading ? (
                <p className="status-text">Cargando populares...</p>
              ) : trendingError ? (
                <p className="status-text error-text">{trendingError}</p>
              ) : (
                <div className="anime-list">
                  {trending.map((anime) => (
                    <div key={anime.mal_id} className="anime-item">
                      <img src={anime.images.jpg.image_url} alt={anime.title} className="anime-img" />
                      <div className="anime-details">
                        <h3>{anime.title}</h3>
                        <span className="score">⭐ {anime.score || 'N/A'}</span>
                        <div className="anime-actions">
                          {/* Abre el modal con la información completa del anime */}
                          <button className="detail-btn" onClick={() => openAnimeDetail(anime)}>
                            Detalle
                          </button>
                          {/* Botón que cambia a tick verde si el anime ya está en la biblioteca */}
                          <button
                            className={`add-btn ${userLibraryMalIds.has(anime.mal_id) ? 'added' : ''}`}
                            onClick={() => agregarALista(anime)}
                          >
                            {userLibraryMalIds.has(anime.mal_id) ? '✓' : '+'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Toast de confirmación al añadir o error */}
          <Toast
            message={mensajeConfirmacion}
            type={toastType}
            onClose={() => setMensajeConfirmacion('')}
          />

          {/* Indicador de carga durante la búsqueda */}
          {cargando && <p className="status-text">Buscando...</p>}

          {/* Lista de resultados de la búsqueda */}
          <div className="anime-list">
            {resultados.map((anime) => (
              <div key={anime.mal_id} className="anime-item">
                <img src={anime.images.jpg.image_url} alt={anime.title} className="anime-img" />
                <div className="anime-details">
                  <h3>{anime.title}</h3>
                  <span className="score">⭐ {anime.score || 'N/A'}</span>
                  <div className="anime-actions">
                    <button className="detail-btn" onClick={() => openAnimeDetail(anime)}>Detalle</button>
                    {/* Botón que cambia a tick verde si el anime ya está en la biblioteca */}
                    <button
                      className={`add-btn ${userLibraryMalIds.has(anime.mal_id) ? 'added' : ''}`}
                      onClick={() => agregarALista(anime)}
                    >
                      {userLibraryMalIds.has(anime.mal_id) ? '✓' : '+'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal de detalle: se renderiza solo cuando hay un anime seleccionado */}
        {selectedAnime && (
          <AnimeDetailModal anime={selectedAnime} onClose={closeAnimeDetail} />
        )}

        <BottomNav />
      </div>
    </MainLayout>
  );
};

export default Busqueda;