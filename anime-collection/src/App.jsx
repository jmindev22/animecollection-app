// Componente raíz de la aplicación
// Define todas las rutas disponibles y las protege según requieran autenticación o no
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Registro from './pages/Registro';
import Login from './pages/Login';
import Principal from './pages/Principal';
import Home from './pages/Home';
import Busqueda from './pages/Busqueda';
import MisAnime from './pages/MisAnime';
import Estadisticas from './pages/Estadisticas';
import Usuario from './pages/Usuario';
import Ajustes from './pages/Ajustes';
import Explorar from './pages/Explorar';
import NuevaCont from './pages/NuevaCont';
import { ThemeProvider } from './modo/Tema';
import PrivateRoute from './router/PrivateRoute';
import React from "react";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/login" element={<Login />} />
          <Route path="/nuevacont" element={<NuevaCont />} />

          {/* Rutas protegidas */}
          <Route path="/principal" element={<PrivateRoute><Principal /></PrivateRoute>} />
          <Route path="/busqueda" element={<PrivateRoute><Busqueda /></PrivateRoute>} />
          <Route path="/misanime" element={<PrivateRoute><MisAnime /></PrivateRoute>} />
          <Route path="/estadisticas" element={<PrivateRoute><Estadisticas /></PrivateRoute>} />
          <Route path="/usuario" element={<PrivateRoute><Usuario /></PrivateRoute>} />
          <Route path="/explorar" element={<PrivateRoute><Explorar /></PrivateRoute>} />
          <Route path="/ajustes" element={<PrivateRoute><Ajustes /></PrivateRoute>} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
