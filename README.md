# AnimeCollection

Aplicación web y Android para llevar tu colección de anime: qué estás viendo, por qué capítulo vas y qué nota le pones. Está inspirada en Letterboxd.

Es un proyecto del ciclo de Desarrollo de Aplicaciones Multiplataforma (DAM). No está publicada en internet: se instala en local.

<p>
  <img src="capturas/inicio.png" alt="Pantalla de inicio con los accesos a la lista, las estadísticas, la búsqueda y los ajustes" width="30%">
  <img src="capturas/mi-lista.png" alt="Lista de anime con el estado, la nota y el capítulo de cada uno" width="30%">
  <img src="capturas/estadisticas.png" alt="Estadísticas con el total de anime, la nota media y un gráfico por estados" width="30%">
</p>

## Qué se puede hacer

- **Buscar** anime por nombre y ver su ficha: sinopsis, géneros, estudio y tráiler.
- **Explorar** los estrenos por año y temporada, y ordenarlos por popularidad, puntuación o título.
- **Organizar la lista:** estado (viendo, pendiente, terminado o abandonado), capítulo actual, nota del 1 al 10 y favoritos.
- **Ver estadísticas:** nota media, episodios vistos y gráficos por estado y por nota.
- **Personalizar la cuenta:** nombre, correo, contraseña, avatar y modo oscuro.

## Tecnologías

- **Interfaz:** React, Redux Toolkit, React Router, Recharts y Vite
- **Servidor:** Node.js y Express
- **Base de datos:** SQLite
- **Android:** Capacitor
- **Datos de los anime:** [Jikan](https://jikan.moe/), una API no oficial de MyAnimeList

## Contenido

- [`anime-collection/`](anime-collection): la interfaz en React y el proyecto de Android.
- [`proyecto/backend/`](proyecto/backend): el servidor y la base de datos.

## Instalación

Necesitas [Node.js](https://nodejs.org/) 22 o superior.

1. Descarga el proyecto:

   ```bash
   git clone https://github.com/jmindev22/animecollection-app.git
   cd animecollection-app
   ```

2. Arranca el servidor. La primera vez crea la base de datos vacía:

   ```bash
   cd proyecto/backend
   npm install
   node server.js
   ```

3. Indica la dirección del servidor en `anime-collection/src/api.js`. Si lo usas todo en el mismo ordenador:

   ```js
   const BASE = 'http://localhost:5000';
   ```

4. En otra terminal, desde la carpeta principal, arranca la interfaz:

   ```bash
   cd anime-collection
   npm install
   npm run dev
   ```

La aplicación queda disponible en http://localhost:5173.

### Android

Necesitas Android Studio. En `api.js` pon la IP del ordenador donde está el servidor, y cámbiala también en `capacitor.config.json` y en `android/app/src/main/res/xml/network_security_config.xml`. Después, dentro de `anime-collection`:

```bash
npm run build
npx cap sync android
npx cap open android
```

## Limitaciones

- Está pensada para usarse en local. Las contraseñas se guardan cifradas con bcrypt, pero el servidor no comprueba la sesión en cada petición, así que no conviene publicarla tal como está.
- Para recuperar la contraseña basta con saber el nombre de usuario y el correo.
- La búsqueda y los estrenos dependen de que Jikan esté disponible.
