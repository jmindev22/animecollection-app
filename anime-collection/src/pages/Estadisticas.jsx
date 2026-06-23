// Pantalla de estadísticas del usuario
// Muestra métricas y gráficos calculados a partir de la biblioteca personal del usuario
import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import MainLayout from './MainLayout';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import BottomNav from '../components/BottomNav';
import './Estadisticas.css';
import BASE from '../api';

// Componente personalizado para mostrar tooltip en el gráfico de barras de notas
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="custom-tooltip-label">Nota: {payload[0].payload.nota}</p>
        <p className="custom-tooltip-value">Cantidad: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

// Componente principal de la página de estadísticas
const Estadisticas = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.userData);
  const [misAnimes, setMisAnimes] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (user) {
      // Cargar la biblioteca del usuario para calcular estadísticas
      setCargando(true);
      fetch(`${BASE}/api/biblioteca/${user.id_usuario}`)
        .then(res => res.json())
        .then(data => {
          setMisAnimes(data);
          setCargando(false);
        })
        .catch(err => {
          console.error("Error cargando stats:", err);
          setCargando(false);
        });
    }
  }, [user]);

  // Calcular estadísticas principales usando useMemo para optimizar rendimiento
  const stats = useMemo(() => {
    const total = misAnimes.length;
    const favs = misAnimes.filter(a => Number(a.favorito) === 1).length;

    // Total de episodios vistos — suma de todos los capítulos actuales
    const totalEpisodios = misAnimes.reduce((acc, curr) => acc + Number(curr.capitulo_actual), 0);
    // Calcular la nota media solo con las puntuaciones válidas (>0)
    const notasValidas = misAnimes.filter(a => Number(a.puntuacion_personal) > 0);

    // Evitar división por cero y formatear a 1 decimal
    let media = "0.0";
    if (notasValidas.length > 0) {
      const suma = notasValidas.reduce((acc, curr) => acc + Number(curr.puntuacion_personal), 0);
      media = (suma / notasValidas.length).toFixed(1);
    }

    // Contar cuántos animes hay en cada estado para el gráfico de pastel
    const estados = [
      { name: 'Viendo',      value: misAnimes.filter(a => a.estado === 'viendo').length,     color: '#4facfe' },
      { name: 'Pendientes',  value: misAnimes.filter(a => a.estado === 'pendiente').length,   color: '#f093fb' },
      { name: 'Terminados',  value: misAnimes.filter(a => a.estado === 'completado').length,  color: '#43e97b' },
      { name: 'Abandonados', value: misAnimes.filter(a => a.estado === 'abandonado').length,  color: '#ff6b6b' },
    ].filter(e => e.value > 0);

    // Contar la frecuencia de cada nota del 1 al 10 para el gráfico de barras
    const frecuenciaNotas = Array.from({ length: 10 }, (_, i) => ({
      nota: i + 1,
      cantidad: misAnimes.filter(a => Number(a.puntuacion_personal) === i + 1).length
    }));

    return { total, favs, media, totalEpisodios, estados, frecuenciaNotas };
  }, [misAnimes]);

  return (
    <MainLayout>
      <div className="stats-page">
        <div className="stats-header">
          <h2>Mis Estadísticas</h2>
        </div>

        <div className="stats-scroll-area">
          {cargando && (
            <p style={{ textAlign: 'center', color: 'var(--muted-text)', marginTop: '20px' }}>
              Cargando estadísticas...
            </p>
          )}

          {!cargando && (
            <>
              {/* Fila 1 — métricas principales */}
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-value">{stats.total}</span>
                  <span className="stat-label">Animes</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{stats.media}</span>
                  <span className="stat-label">Nota Media</span>
                </div>
                <div className="stat-card primary">
                  <span className="stat-value">⭐ {stats.favs}</span>
                  <span className="stat-label">Favoritos</span>
                </div>
              </div>

              {/* Fila 2 — episodios vistos */}
              <div className="stats-grid">
                <div className="stat-card" style={{ gridColumn: 'span 3' }}>
                  <span className="stat-value">{stats.totalEpisodios}</span>
                  <span className="stat-label">Episodios vistos</span>
                </div>
              </div>

              {/* Fila 3 — gráficos de distribución de estados y frecuencia de notas */}
              {stats.total > 0 ? (
                <>
                  <div className="chart-container">
                    <h3>Distribución de estados</h3>
                    <div style={{ width: '100%', height: 250 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={stats.estados} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {stats.estados.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
              {/* Gráfico de barras para mostrar la frecuencia de cada nota del 1 al 10 */}
                  <div className="chart-container">
                    <h3>Tus Puntuaciones</h3>
                    <div style={{ width: '100%', height: 200 }}>
                      <ResponsiveContainer>
                        <BarChart data={stats.frecuenciaNotas}>
                          <XAxis dataKey="nota" stroke="#888" fontSize={12} />
                          <YAxis hide />
                          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                          <Bar dataKey="cantidad" fill="#4facfe" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              ) : (
                <div className="no-data-msg">
                  <p>Aún no tienes datos para mostrar estadísticas.</p>
                  <button onClick={() => navigate('/principal')}>Explorar Animes</button>
                </div>
              )}
            </>
          )}
        </div>

        <BottomNav />
      </div>
    </MainLayout>
  );
};

export default Estadisticas;