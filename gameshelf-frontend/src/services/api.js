// Acceso centralizado a la API de GameShelf.
// Así no repetimos la URL ni las cabeceras en cada componente.

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '')

async function peticion(ruta, { metodo = 'GET', cuerpo, clave } = {}) {
  const cabeceras = {}

  if (cuerpo !== undefined) {
    cabeceras['Content-Type'] = 'application/json'
  }

  if (clave) {
    cabeceras['x-api-key'] = clave
  }

  let respuesta

  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    })
  } catch {
    const error = new Error(
      'No se pudo contactar con el servidor. Comprueba que el Backend está en marcha y que la URL de la API es correcta.',
    )
    error.status = 0
    throw error
  }

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    const error = new Error(
      datos?.error ||
        `El servidor ha respondido con el código ${respuesta.status}.`,
    )
    error.status = respuesta.status
    throw error
  }

  return datos
}

export function listarVideojuegos() {
  return peticion('/videojuegos')
}

export function listarUsuarios() {
  return peticion('/usuarios')
}

export function listarResenyas() {
  return peticion('/resenyas')
}

export function crearVideojuego(datos, clave) {
  return peticion('/videojuegos', { metodo: 'POST', cuerpo: datos, clave })
}

export function actualizarVideojuego(id, datos, clave) {
  return peticion(`/videojuegos/${id}`, {
    metodo: 'PATCH',
    cuerpo: datos,
    clave,
  })
}

export function eliminarVideojuego(id, clave) {
  return peticion(`/videojuegos/${id}`, { metodo: 'DELETE', clave })
}

export function crearResenya(datos, clave) {
  return peticion('/resenyas', { metodo: 'POST', cuerpo: datos, clave })
}

export function eliminarResenya(id, clave) {
  return peticion(`/resenyas/${id}`, { metodo: 'DELETE', clave })
}

export function obtenerMensajeError(error) {
  if (error?.status === 401) {
    return 'Clave de edición incorrecta o ausente (401). Revísala y vuelve a intentarlo.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Ha ocurrido un error inesperado. Vuelve a intentarlo.'
}
