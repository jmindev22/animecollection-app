// Contexto global que gestiona el tema de la aplicación (modo claro / modo oscuro)
// Usa React Context para que cualquier componente pueda acceder al tema sin pasar props
// IMPORTANTE => El tema elegido se guarda en localStorage para que persista entre sesiones
import React, { createContext, useState, useEffect } from 'react';

// Crea el contexto con un valor por defecto
export const ThemeContext = createContext({
  isDarkMode: false,
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  // Al iniciar leemos la preferencia guardada en localStorage
  const storedTheme = localStorage.getItem('isDarkMode') === 'true';
  const [isDarkMode, setIsDarkMode] = useState(storedTheme);

  // Cada vez que cambia el tema actualizamos localStorage y el atributo del body
  useEffect(() => {
    localStorage.setItem('isDarkMode', isDarkMode);
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // Función que alterna entre modo claro y oscuro
  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Envolvemos los componentes hijos con el contexto para que tengan acceso al tema
  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};