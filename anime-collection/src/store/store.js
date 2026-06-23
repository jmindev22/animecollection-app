// Configuración del store global de Redux
// El store es el contenedor central donde se guarda el estado de toda la aplicación
// En este caso solo tenemos un reducer: 'user', que gestiona los datos del usuario logueado
import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';

export const store = configureStore({
  reducer: {
    // 'user' es el nombre con el que accedemos al estado desde los componentes
    // Ejemplo: useSelector((state) => state.user.userData)
    user: userReducer,
  },
});