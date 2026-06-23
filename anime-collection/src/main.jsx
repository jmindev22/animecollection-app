// Punto de entrada principal de la aplicación
// Es el primer archivo que ejecuta React al arrancar
// Monta el componente App en el elemento con id 'root' del index.html
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import { store } from './store/store'

createRoot(document.getElementById('root')).render(
  // StrictMode activa advertencias adicionales en desarrollo para detectar problemas
  <StrictMode>
    {/* Provider hace que el store de Redux esté disponible en toda la aplicación */}
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
