// Servicio centralizado de acceso a la API de GameShelf.
// Todas las peticiones pasan por aquí para no repetir la URL ni el manejo de
// errores en cada componente.

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = estado
  }
}

async function leerRespuesta(respuesta) {
  const texto = await respuesta.text()

  if (!texto) {
    return null
  }

  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

async function peticion(ruta, { metodo = 'GET', cuerpo, clave } = {}) {
  const cabeceras = {}

  // Content-Type solo cuando hay cuerpo: así los GET no generan un preflight
  // innecesario. Las escrituras sí lo generarán por Content-Type y x-api-key.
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
    throw new ApiError(
      'No se pudo contactar con el servidor. Comprueba que el Backend está en marcha y que la URL de la API es correcta.',
      0,
    )
  }

  const datos = await leerRespuesta(respuesta)

  if (!respuesta.ok) {
    const mensaje =
      datos && typeof datos.error === 'string'
        ? datos.error
        : `El servidor ha respondido con el código ${respuesta.status}.`

    throw new ApiError(mensaje, respuesta.status)
  }

  return datos
}

// ---------------------------------------------------------------------------
// Lecturas públicas
// ---------------------------------------------------------------------------
export function listarVideojuegos() {
  return peticion('/videojuegos')
}

export function listarUsuarios() {
  return peticion('/usuarios')
}

export function listarResenyas() {
  return peticion('/resenyas')
}

// ---------------------------------------------------------------------------
// Escrituras protegidas con x-api-key
// ---------------------------------------------------------------------------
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

export function crearUsuario(datos, clave) {
  return peticion('/usuarios', { metodo: 'POST', cuerpo: datos, clave })
}

export function crearResenya(datos, clave) {
  return peticion('/resenyas', { metodo: 'POST', cuerpo: datos, clave })
}

export function eliminarResenya(id, clave) {
  return peticion(`/resenyas/${id}`, { metodo: 'DELETE', clave })
}

// ---------------------------------------------------------------------------
// Traducción de errores para la interfaz
// ---------------------------------------------------------------------------
export function obtenerMensajeError(error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Clave de edición incorrecta o ausente (401). Revísala y vuelve a intentarlo.'
    }

    if (error.status === 0) {
      return error.message
    }

    return error.message
  }

  return 'Ha ocurrido un error inesperado. Vuelve a intentarlo.'
}
