// Componente de notificación flotante reutilizable
// Se muestra en la parte inferior de la pantalla durante unos segundos y desaparece solo
import { useEffect, useState } from 'react';
import './Toast.css';

const Toast = ({ message, type = 'success', duracion = 3000, onClose }) => {
  // Controla si el toast está visible o no
  const [visible, setVisible] = useState(false);
  // Controla si el toast está en proceso de desaparecer (para la animación de salida)
  const [saliendo, setSaliendo] = useState(false);

  // Cada vez que cambia el mensaje, reiniciamos el ciclo de vida del toast
  useEffect(() => {
    if (!message) return;

    // Mostramos el toast con animación de entrada
    setVisible(true);
    setSaliendo(false);

    // Después de 'duracion' ms iniciamos la animación de salida
    const timerSalida = setTimeout(() => {
      setSaliendo(true);
    }, duracion);

    // Después de la animación de salida (400ms más) ocultamos el toast completamente
    const timerCierre = setTimeout(() => {
      setVisible(false);
      // Avisamos al componente padre para que limpie el mensaje
      if (onClose) onClose();
    }, duracion + 400);

    // Limpiamos los timers si el componente se desmonta antes de que terminen
    return () => {
      clearTimeout(timerSalida);
      clearTimeout(timerCierre);
    };
  }, [message, duracion]);

  // Si no está visible no renderizamos nada
  if (!visible) return null;

  return (
    // La clase CSS cambia según el tipo y si está entrando o saliendo
    <div className={`app-toast app-toast--${type} ${saliendo ? 'app-toast--saliendo' : 'app-toast--entrando'}`}>
      {message}
    </div>
  );
};

export default Toast;