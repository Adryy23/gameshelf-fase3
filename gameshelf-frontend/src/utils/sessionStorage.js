// La clave de edición se guarda únicamente en sessionStorage: dura mientras
// esté abierta esta pestaña y desaparece al cerrarla.
export const CLAVE_SESION = 'gameshelf.claveEdicion'

export function leerClaveSesion() {
  try {
    return window.sessionStorage.getItem(CLAVE_SESION) || ''
  } catch {
    return ''
  }
}

export function guardarClaveSesion(clave) {
  try {
    if (clave) {
      window.sessionStorage.setItem(CLAVE_SESION, clave)
    } else {
      window.sessionStorage.removeItem(CLAVE_SESION)
    }
  } catch {
    // Si el navegador bloquea sessionStorage, la aplicación sigue funcionando
    // en memoria durante la sesión actual.
  }
}
