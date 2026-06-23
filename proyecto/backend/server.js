// Servidor backend de AnimeCollection
// Gestiona todas las peticiones de la aplicación: usuarios, biblioteca y contraseñas
// Se usa Node.js, Express, SQLite y Bcrypt
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
// Permitimos peticiones desde el frontend
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// Permitimos recibir datos en formato JSON
app.use(express.json());

// Conexión a la base de datos
const db = new sqlite3.Database('./database.sqlite');

// Crear tablas si no existen
db.serialize(() => {

  // Tabla de usuarios => almacena las cuentas registradas
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    correo TEXT NOT NULL,
    nickname TEXT NOT NULL,
    contraseña TEXT NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabla de anime => almacena información básica de cada anime
  db.run(`CREATE TABLE IF NOT EXISTS anime (
    id_anime INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    estudio TEXT,
    año INTEGER,
    nota_media DECIMAL(3,2),
    sinopsis TEXT
  )`);

  // Tabla de géneros => almacena los diferentes géneros de anime
  db.run(`CREATE TABLE IF NOT EXISTS generos (
    id_genero INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_genero TEXT
  )`);

  // Tabla de valoraciones => puntuaciones y reseñas de usuarios sobre animes
  db.run(`CREATE TABLE IF NOT EXISTS valoraciones (
    id_valoracion INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_anime INTEGER NOT NULL,
    nota TINYINT,
    reseña TEXT,
    fecha_valoracion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_anime) REFERENCES anime(id_anime)
  )`);

  // Tabla intermedia que relaciona animes con sus géneros (relación muchos a muchos)
  db.run(`CREATE TABLE IF NOT EXISTS anime_genero (
    id_anime_genero INTEGER PRIMARY KEY AUTOINCREMENT,
    id_anime INTEGER NOT NULL,
    id_genero INTEGER NOT NULL,
    FOREIGN KEY (id_anime) REFERENCES anime(id_anime),
    FOREIGN KEY (id_genero) REFERENCES generos(id_genero)
  )`);
});

// Tabla de biblioteca personal de cada usuario
// Almacena los animes que cada usuario ha añadido a su colección con su estado, puntuación personal, favorito y capítulo actual
db.run(`CREATE TABLE IF NOT EXISTS biblioteca_usuario (
    id_biblioteca INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    mal_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    imagen_url TEXT,
    puntuacion DECIMAL(3,2),
    estado TEXT DEFAULT 'viendo',
    puntuacion_personal INTEGER DEFAULT 0,
    favorito INTEGER DEFAULT 0,
    capitulo_actual INTEGER DEFAULT 1,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
  )`);

// ===== REGISTRO DE USUARIO =====
// Comprueba que el nickname y correo no estén en uso antes de registrar
// La contraseña se cifra con Bcrypt antes de guardarla
app.post('/api/register', async (req, res) => {
  const { correo, nickname, contraseña } = req.body;

  // Validamos que todos los campos estén rellenos
  if (!correo || !nickname || !contraseña) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  // Comprobamos si el nickname ya existe
  db.get('SELECT id_usuario FROM usuarios WHERE nickname = ?', [nickname], (err, row) => {
    if (err) return res.status(500).json({ error: 'Error en la base de datos' });

    if (row) {
      return res.status(400).json({ error: 'Ese nombre de usuario ya está en uso' });
    }

    // Comprobamos si el correo ya existe
    db.get('SELECT id_usuario FROM usuarios WHERE correo = ?', [correo], (err, row) => {
      if (err) return res.status(500).json({ error: 'Error en la base de datos' });

      if (row) {
        return res.status(400).json({ error: 'Ese correo ya está registrado' });
      }

      // Todo libre, registramos el usuario y ciframos la contraseña
      bcrypt.hash(contraseña, 10, (err, hashedPassword) => {
        if (err) return res.status(500).json({ error: 'Error al procesar contraseña' });

        const stmt = db.prepare('INSERT INTO usuarios (correo, nickname, contraseña) VALUES (?, ?, ?)');
        stmt.run(correo, nickname, hashedPassword, function(err) {
          if (err) return res.status(500).json({ error: 'Error al guardar el usuario' });
          res.json({ id_usuario: this.lastID, mensaje: 'Usuario registrado correctamente' });
        });
        stmt.finalize();
      });
    });
  });
});

// ===== LOGIN DE USUARIO =====
// Busca el usuario por correo y compara la contraseña cifrada con Bcrypt
// Si todo es correcto devuelve los datos del usuario al frontend
app.post('/api/login', (req, res) => {
  const { correo, contraseña } = req.body;

  db.get('SELECT * FROM usuarios WHERE correo = ?', [correo], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: 'Usuario no encontrado' });

    // Comparamos la contraseña introducida con la cifrada en la base de datos
    const match = await bcrypt.compare(contraseña, user.contraseña);
    if (!match) return res.status(400).json({ error: 'Contraseña incorrecta' });

    res.json({
      id_usuario: user.id_usuario,
      nickname: user.nickname,
      correo: user.correo
    });
  });
});

// ===== AÑADIR ANIME A LA BIBLIOTECA =====
// Guarda un anime en la biblioteca personal del usuario
// Si no se especifica capítulo actual, se inicia en 1 por defecto
app.post('/api/biblioteca/add', (req, res) => {
  const { id_usuario, mal_id, nombre, imagen_url, puntuacion, capitulo_actual } = req.body;

  const sql = `INSERT INTO biblioteca_usuario (id_usuario, mal_id, nombre, imagen_url, puntuacion, capitulo_actual) 
               VALUES (?, ?, ?, ?, ?, ?)`;

  // Si no llega capitulo_actual usamos 1 como valor por defecto
  let capituloInicial = 1;
  if (capitulo_actual) {
    capituloInicial = capitulo_actual;
  }

  db.run(sql, [id_usuario, mal_id, nombre, imagen_url, puntuacion, capituloInicial], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Anime guardado en tu colección', id: this.lastID });
  });
});

// ===== RESTABLECER CONTRASEÑA =====
// Permite recuperar la contraseña verificando nickname y correo
app.post('/api/password/reset', async (req, res) => {
  const { nickname, correo, contraseña } = req.body;

  // Validamos que todos los campos estén rellenos
  if (!nickname || !correo || !contraseña) {
    return res.status(400).json({ error: 'Usuario, correo y nueva contraseña son obligatorios' });
  }

  // Buscamos un usuario que coincida con ese nickname Y ese correo
  db.get('SELECT * FROM usuarios WHERE nickname = ? AND correo = ?', [nickname, correo], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: 'No existe un usuario con ese nombre y correo' });

    // Ciframos la nueva contraseña y la guardamos
    const hashedPassword = await bcrypt.hash(contraseña, 10);
    db.run('UPDATE usuarios SET contraseña = ? WHERE id_usuario = ?', [hashedPassword, user.id_usuario], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Contraseña restablecida correctamente' });
    });
  });
});

// ===== OBTENER BIBLIOTECA DEL USUARIO =====
// Devuelve todos los animes de la biblioteca personal de un usuario
app.get('/api/biblioteca/:id_usuario', (req, res) => {
  const sql = `SELECT * FROM biblioteca_usuario WHERE id_usuario = ?`;
  db.all(sql, [req.params.id_usuario], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ===== ACTUALIZAR CAMPO DE UN ANIME =====
// Permite modificar un campo concreto de un anime en la biblioteca
app.put('/api/biblioteca/update/:id_biblioteca', (req, res) => {
  const { id_biblioteca } = req.params;
  const { columna, valor } = req.body;

  // Solo permitimos actualizar estas columnas por seguridad
  const columnasPermitidas = ['estado', 'puntuacion_personal', 'favorito', 'capitulo_actual'];
  if (!columnasPermitidas.includes(columna)) {
    return res.status(400).json({ error: 'Columna no permitida' });
  }

  const sql = `UPDATE biblioteca_usuario SET ${columna} = ? WHERE id_biblioteca = ?`;
  db.run(sql, [valor, id_biblioteca], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Actualizado con éxito' });
  });
});

// ===== ELIMINAR ANIME DE LA BIBLIOTECA =====
// Elimina permanentemente un anime de la biblioteca del usuario
app.delete('/api/biblioteca/delete/:id_biblioteca', (req, res) => {
  const sql = 'DELETE FROM biblioteca_usuario WHERE id_biblioteca = ?';
  db.run(sql, [req.params.id_biblioteca], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: 'Eliminado correctamente' });
  });
});

// ===== ACTUALIZAR NICKNAME Y CORREO =====
// Permite al usuario cambiar su nickname y correo desde Ajustes o Perfil
app.put('/api/usuario/actualizar/:id', (req, res) => {
  const { id } = req.params;
  const { nickname, email } = req.body;

  // Validamos que los campos no estén vacíos
  if (!nickname || !email) {
    return res.status(400).json({ error: "Nickname o Email no pueden estar vacíos" });
  }

  // Comprobamos que el nickname o correo no estén en uso por otro usuario
  const sqlCheck = `SELECT id_usuario FROM usuarios WHERE (nickname = ? OR correo = ?) AND id_usuario != ?`;
  db.get(sqlCheck, [nickname, email, id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    if (row) {
      return res.status(400).json({ error: "Ese correo o nickname ya está en uso." });
    }

    // Todo libre por lo tanto actualizamos los datos del usuario
    const sqlUpdate = `UPDATE usuarios SET nickname = ?, correo = ? WHERE id_usuario = ?`;
    db.run(sqlUpdate, [nickname, email, id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Usuario actualizado correctamente' });
    });
  });
});

// ===== CAMBIAR CONTRASEÑA DESDE AJUSTES =====
// Permite cambiar la contraseña verificando primero la contraseña actual
app.put('/api/password/change/:id', async (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  // Validamos que ambos campos estén rellenos
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Contraseña actual y nueva son obligatorias' });
  }

  db.get('SELECT * FROM usuarios WHERE id_usuario = ?', [id], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: 'Usuario no encontrado' });

    // Verificamos que la contraseña actual introducida sea correcta
    const match = await bcrypt.compare(currentPassword, user.contraseña);
    if (!match) {
      return res.status(400).json({ error: 'Contraseña actual incorrecta' });
    }

    // Ciframos la nueva contraseña y la guardamos
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.run('UPDATE usuarios SET contraseña = ? WHERE id_usuario = ?', [hashedPassword, id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ mensaje: 'Contraseña actualizada correctamente' });
    });
  });
});

// Iniciamos el servidor en el puerto 5000
app.listen(5000, '0.0.0.0', () => console.log('Todo ok'));