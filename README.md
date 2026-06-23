# AnimeCollection

AnimeCollection es una aplicación web para catalogar, puntuar y explorar anime, inspirada en la experiencia de Letterboxd. Permite a los usuarios organizar su colección de anime, añadir reseñas y ver estadísticas personales de visualización.

## Tecnologías utilizadas

- React
- SQLite
- JavaScript
- HTML5
- CSS3
- Vite
- Capacitor (para soporte móvil/Android)

## Instalación y configuración

1. Clonar el repositorio:

```bash
git clone <URL-del-repositorio>
```

2. Navegar al directorio del proyecto:

```bash
cd "AnimeCollection"
```

3. Instalar dependencias del frontend:

```bash
cd anime-collection
npm install
```

4. Configurar la base de datos SQLite según sea necesario. Asegúrate de que el backend esté preparado para conectarse a la base de datos local.

## Cómo ejecutar el proyecto localmente

### Frontend

Dentro de `anime-collection`:

```bash
npm run dev
```

Luego abre la dirección indicada en la terminal (generalmente `http://localhost:5173`).

### Backend

Si el proyecto requiere un backend separado, navega al directorio correspondiente y ejecuta el servidor. Por ejemplo:

```bash
cd proyecto/backend
npm install
npm start
```

Asegúrate de que el backend esté conectado a la base de datos SQLite y que la URL de la API utilizada por el frontend coincida con la configuración local.