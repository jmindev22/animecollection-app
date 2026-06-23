// Slice de Redux que gestiona el estado del usuario logueado
// Controla el login, logout, actualización de datos y cambio de avatar
import { createSlice } from '@reduxjs/toolkit';

// Al arrancar la app intentamos recuperar los datos del usuario desde localStorage
const usuarioGuardado = localStorage.getItem('usuario_identificado');

// Si existe un usuario guardado lo convertimos de texto a objeto, si no usamos null
let usuarioInicial = null;
if (usuarioGuardado) {
  usuarioInicial = JSON.parse(usuarioGuardado);
}

const userSlice = createSlice({
  name: 'user',
  initialState: {
    // Si había un usuario guardado en disco lo cargamos, si no null
    userData: usuarioInicial,
  },
  reducers: {
    // Acción que se llama cuando el usuario inicia sesión correctamente
    // Guarda los datos del usuario en Redux y en localStorage
    // También recupera el avatar guardado previamente para ese usuario
    loginSuccess: (state, action) => {
      // Buscamos si el usuario ya tenía un avatar guardado de sesiones anteriores
      const avatarGuardado = localStorage.getItem('avatar_' + action.payload.id_usuario);

      // Construimos el objeto del usuario con su avatar si lo tenía
      const usuarioConAvatar = { ...action.payload };
      if (avatarGuardado) {
        usuarioConAvatar.avatar = avatarGuardado;
      } else {
        usuarioConAvatar.avatar = null;
      }

      // Guardamos en Redux y en localStorage
      state.userData = usuarioConAvatar;
      localStorage.setItem('usuario_identificado', JSON.stringify(state.userData));
    },

    // Acción que se llama cuando el usuario cierra sesión
    // Limpia el estado de Redux y elimina los datos del localStorage
    logout: (state) => {
      state.userData = null;
      localStorage.removeItem('usuario_identificado');
    },

    // Acción que se llama cuando el usuario actualiza su nickname o correo
    // Combina los datos anteriores con los nuevos para no perder ningún campo
    updateUser: (state, action) => {
      const datosCombinados = { ...state.userData, ...action.payload };
      state.userData = datosCombinados;
      localStorage.setItem('usuario_identificado', JSON.stringify(state.userData));
    },

    // Acción que se llama cuando el usuario elige un nuevo avatar
    // Guarda la URL del avatar tanto en Redux como en localStorage
    // Se guarda con la clave 'avatar_id' para que persista aunque se cierre sesión
    updateAvatar: (state, action) => {
      state.userData.avatar = action.payload;
      localStorage.setItem('usuario_identificado', JSON.stringify(state.userData));
      localStorage.setItem('avatar_' + state.userData.id_usuario, action.payload);
    }
  },
});

// Exportamos las acciones para usarlas en los componentes con useDispatch
export const { loginSuccess, logout, updateUser, updateAvatar } = userSlice.actions;

// Exportamos el reducer para registrarlo en el store
export default userSlice.reducer;