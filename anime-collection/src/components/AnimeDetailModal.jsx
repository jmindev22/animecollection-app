// Componente modal que muestra la información detallada de un anime
// Se abre al pulsar "Detalle" en Busqueda o Explorar
import './AnimeDetailModal.css';

const AnimeDetailModal = ({ anime, onClose }) => {
  // Si no hay anime seleccionado, no renderiza nada
  if (!anime) return null;

  // Título principal del anime
  const title = anime.title || 'Anime';

  // Título en inglés, si no existe usamos el título original
  let englishTitle = title;
  if (anime.title_english) {
    englishTitle = anime.title_english;
  }

  // Puntuación con un decimal, si no existe mostramos N/A
  let score = 'N/A';
  if (anime.score) {
    score = anime.score.toFixed(1);
  }

  // Número de episodios
  let episodes = 'N/A';
  if (anime.episodes) {
    episodes = anime.episodes;
  }

  // Tipo de anime (TV, Movie, OVA...)
  let type = 'N/A';
  if (anime.type) {
    type = anime.type;
  }

  // Duración por episodio
  let duration = 'N/A';
  if (anime.duration) {
    duration = anime.duration;
  }

  // Clasificación de edad
  let rating = 'N/A';
  if (anime.rating) {
    rating = anime.rating;
  }

  // Fechas de emisión
  let airing = 'N/A';
  if (anime.aired && anime.aired.string) {
    airing = anime.aired.string;
  }

  // Géneros => convertimos el array en texto separado por comas
  let genres = 'N/A';
  if (anime.genres && anime.genres.length > 0) {
    genres = anime.genres.map((genre) => genre.name).join(', ');
  }

  // Estudios de animación => convertimos el array en texto separado por comas
  let studios = 'N/A';
  if (anime.studios && anime.studios.length > 0) {
    studios = anime.studios.map((studio) => studio.name).join(', ');
  }

  // URL del trailer => puede no existir en todos los animes
  let trailerUrl = null;
  if (anime.trailer && anime.trailer.url) {
    trailerUrl = anime.trailer.url;
  }

  // Sinopsis => si no existe mostramos un mensaje alternativo
  let sinopsis = 'Sin sinopsis disponible.';
  if (anime.synopsis) {
    sinopsis = anime.synopsis;
  }

  return (
    <div className="anime-detail-overlay">
      <div className="anime-detail-card">
        {/* Botón para cerrar el modal */}
        <button className="anime-detail-close" onClick={onClose}>×</button>

        {/* Sección superior: portada e información básica */}
        <div className="anime-detail-top">
          <img
            src={anime.images.jpg.image_url}
            alt={title}
            className="anime-detail-cover"
          />
          <div className="anime-detail-meta">
            <h2>{title}</h2>
            {/* Solo mostramos el título en inglés si es diferente al original */}
            {englishTitle !== title && (
              <p className="anime-detail-subtitle">{englishTitle}</p>
            )}
            <p><strong>Puntuación:</strong> {score}</p>
            <p><strong>Tipo:</strong> {type}</p>
            <p><strong>Episodios:</strong> {episodes}</p>
            <p><strong>Duración:</strong> {duration}</p>
            <p><strong>Clasificación:</strong> {rating}</p>
          </div>
        </div>

        {/* Sinopsis del anime */}
        <div className="anime-detail-section">
          <h3>Sinopsis</h3>
          <p>{sinopsis}</p>
        </div>

        {/* Grid con géneros, estudio y fechas de emisión */}
        <div className="anime-detail-grid">
          <div>
            <h4>Géneros</h4>
            <p>{genres}</p>
          </div>
          <div>
            <h4>Estudio</h4>
            <p>{studios}</p>
          </div>
          <div>
            <h4>Aired</h4>
            <p>{airing}</p>
          </div>
        </div>

        {/* Acciones: enlace a MyAnimeList y trailer si está disponible */}
        <div className="anime-detail-actions">
          <a href={anime.url} target="_blank" rel="noreferrer" className="detail-link">
            Ver en MAL
          </a>
          {trailerUrl && (
            <a href={trailerUrl} target="_blank" rel="noreferrer" className="detail-link">
              Trailer
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnimeDetailModal;