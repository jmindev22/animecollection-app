// Pantalla de exploración de animes de temporada, con filtros por año/temporada y ordenamiento por popularidad/puntuación/título
// Muestra métricas y gráficos calculados a partir de la biblioteca personal del usuario
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import MainLayout from './MainLayout';
import BottomNav from '../components/BottomNav';
import AnimeDetailModal from '../components/AnimeDetailModal';
import Toast from '../components/Toast';
import './Explorar.css';
import BASE from '../api';

// Configuraciones para los botones de temporada, año y ordenamiento
const seasonButtons = [
  { label: 'Invierno', value: 'winter' },
  { label: 'Primavera', value: 'spring' },
  { label: 'Verano', value: 'summer' },
  { label: 'Otoño', value: 'fall' },
];

// Genera opciones de año desde el actual hasta 1970
const generateYearOptions = () => {
  const years = [];
  for (let year = 2026; year >= 1970; year--) years.push(year);
  return years;
};

const yearOptions = generateYearOptions();

// Configuraciones para los botones de ordenamiento
const sortOptions = [
  { label: 'Popularidad', value: 'popularity' },
  { label: 'Puntuación', value: 'score' },
  { label: 'A-Z', value: 'title' },
];

// Función para obtener la URL de la API según la temporada seleccionada
const getSeasonUrl = (seasonValue) => {
  if (seasonValue === 'now') return 'https://api.jikan.moe/v4/seasons/now';
  return `https://api.jikan.moe/v4/seasons/${seasonValue}`;
};

// Función para ordenar la lista de animes según el criterio seleccionado
const sortAnimeList = (list, mode) => {
  return [...list].sort((a, b) => {
    if (mode === 'score') return (b.score || 0) - (a.score || 0);
    if (mode === 'title') return a.title.localeCompare(b.title);
    return (b.popularity || 0) - (a.popularity || 0);
  });
};

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

// Determina la temporada actual según el mes
let defaultSeason = 'fall';
if (currentMonth <= 2) defaultSeason = 'winter';
else if (currentMonth <= 5) defaultSeason = 'spring';
else if (currentMonth <= 8) defaultSeason = 'summer';

// Componente principal de la pantalla de exploración
const Explorar = () => {
  const [useCurrentSeason, setUseCurrentSeason] = useState(true);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedSeason, setSelectedSeason] = useState(defaultSeason);
  const [sortingMode, setSortingMode] = useState('popularity');
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [userLibraryMalIds, setUserLibraryMalIds] = useState(new Set());

  const user = useSelector((state) => state.user.userData);
  // Carga los mal_id de los animes que el usuario ya tiene en su biblioteca para evitar duplicados
  useEffect(() => {
    if (user) {
      fetch(`${BASE}/api/biblioteca/${user.id_usuario}`) // ← CAMBIADO
        .then(res => res.json())
        .then(data => {
          const malIds = new Set(data.map(anime => anime.mal_id));
          setUserLibraryMalIds(malIds);
        })
        .catch(err => console.error('Error cargando biblioteca:', err));
    }
  }, [user]);

  // Función para cargar el anime de la temporada seleccionada
  const fetchSeasonAnime = async (seasonValue) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(getSeasonUrl(seasonValue));
      const data = await response.json();

      if (data && data.data) {
        const unique = [];
        const seen = new Set();
        for (const anime of data.data) {
          if (!seen.has(anime.mal_id)) {
            seen.add(anime.mal_id);
            unique.push(anime);
          }
          if (unique.length === 20) break;
        }
        setAnimeList(unique);
      } else {
        setError('No se pudo cargar la temporada seleccionada.');
      }
    } catch (err) {
      setError('Error de conexión al cargar la temporada.');
    } finally {
      setLoading(false);
    }
  };

  // Función para añadir un anime a la biblioteca del usuario
  const addAnimeToLibrary = async (anime) => {
    if (!user) {
      setToastMessage('Debes iniciar sesión para añadir animes');
      setToastType('error');
      return;
    }

    if (userLibraryMalIds.has(anime.mal_id)) {
      setToastMessage('Este anime ya está en tu lista');
      setToastType('error');
      return;
    }

    // Lógica para añadir el anime a la biblioteca del usuario
    try {
      const response = await fetch(`${BASE}/api/biblioteca/add`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_usuario: user.id_usuario,
          mal_id: anime.mal_id,
          nombre: anime.title,
          imagen_url: anime.images?.jpg?.image_url,
          puntuacion: anime.score || 0,
          capitulo_actual: 1,
        }),
      });

      if (response.ok) {
        setToastMessage(`${anime.title} añadido a tu lista`);
        setToastType('success');
        setUserLibraryMalIds(prev => new Set(prev).add(anime.mal_id));
      } else {
        const errorData = await response.json();
        setToastMessage(errorData.error || 'Error al añadir anime');
        setToastType('error');
      }
    } catch (err) {
      setToastMessage('Error de conexión al añadir anime');
      setToastType('error');
    }
  };

  // Carga el anime de la temporada actual al montar el componente
  useEffect(() => {
    const seasonValue = useCurrentSeason ? 'now' : `${selectedYear}/${selectedSeason}`;
    fetchSeasonAnime(seasonValue);
  }, [useCurrentSeason, selectedYear, selectedSeason]);

  const sortedList = sortAnimeList(animeList, sortingMode);

  return (
    <MainLayout>
      <div className="explorar-page">
        <div className="explorar-content">
          <div className="explorar-header">
            <div>
              <h1>Explorar</h1>
              <p>Filtra y ordena el anime de temporada con diferentes criterios.</p>
            </div>
          </div>

          <div className="explorar-controls">
            <div className="control-group">
              <span>Modo de temporada</span>
              <div className="control-buttons">
                {/* Botones para seleccionar entre temporada actual o por año/temporada */}
                <button className={useCurrentSeason ? 'control-btn active' : 'control-btn'} onClick={() => setUseCurrentSeason(true)}>Actual</button>
                <button className={!useCurrentSeason ? 'control-btn active' : 'control-btn'} onClick={() => setUseCurrentSeason(false)}>Por año</button>
              </div>
            </div>

            {!useCurrentSeason && (
              <div className="control-group">
                <span>Año</span>
                {/* Dropdown para seleccionar el año, solo visible si no se está usando la temporada actual */}
                <select className="year-select" value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
                  {yearOptions.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            )}

            {!useCurrentSeason && (
              <div className="control-group">
                <span>Temporada</span>
                <div className="control-buttons">
                  {/* Botones para seleccionar la temporada, solo visibles si no se está usando la temporada actual */}
                  {seasonButtons.map((option) => (
                    <button
                      key={option.value}
                      className={selectedSeason === option.value ? 'control-btn active' : 'control-btn'}
                      onClick={() => setSelectedSeason(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="control-group">
              <span>Ordenar por</span>
              <div className="control-buttons">
                {sortOptions.map((option) => (
                  // Botones para seleccionar el criterio de ordenamiento 
                  <button
                    key={option.value}
                    className={sortingMode === option.value ? 'control-btn active' : 'control-btn'}
                    onClick={() => setSortingMode(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading && <p className="status-text">Cargando anime...</p>}
          {error && <p className="status-text error-text">{error}</p>}
          
          {/* Lista de animes de la temporada, con botón para añadir a la biblioteca del usuario y abrir el modal de detalles al hacer click en la imagen */}
          <div className="anime-list">
            {sortedList.map((anime) => (
              <div key={anime.mal_id} className="anime-item">
                <img
                 // Al hacer click en la imagen del anime, se abre el modal de detalles con la información del anime seleccionado
                  src={anime.images?.jpg?.image_url}
                  alt={anime.title}
                  className="anime-img"
                  onClick={() => setSelectedAnime(anime)}
                  style={{ cursor: 'pointer' }}
                />
                <div className="anime-details">
                  <h3>{anime.title}</h3>
                  <span className="score">⭐ {anime.score || 'N/A'}</span>
                  <p className="anime-meta">Popularidad: {anime.popularity || '—'}</p>
                </div>
                {/* Botón para añadir el anime a la biblioteca del usuario, cambia de estado si ya está añadido */}
                <button
                  className={`add-anime-btn ${userLibraryMalIds.has(anime.mal_id) ? 'added' : ''}`}
                  onClick={() => addAnimeToLibrary(anime)}
                >
                  {userLibraryMalIds.has(anime.mal_id) ? '✓' : '+'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedAnime && (
        <AnimeDetailModal anime={selectedAnime} onClose={() => setSelectedAnime(null)} />
      )}

      <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />

      <BottomNav />
    </MainLayout>
  );
};

export default Explorar;
