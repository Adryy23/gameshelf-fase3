import { useState } from 'react'

const FORMULARIO_VACIO = {
  videojuegoId: '',
  usuarioId: '',
  puntuacion: '5',
  comentario: '',
}

function ResenyaForm({ videojuegos, usuarios, guardando, onCrear }) {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [errorLocal, setErrorLocal] = useState('')

  const faltanDatos = videojuegos.length === 0 || usuarios.length === 0

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setFormulario((anterior) => ({ ...anterior, [name]: value }))
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setErrorLocal('')

    // Los <select> devuelven strings; la API espera números. La conversión
    // explícita se hace aquí, antes de enviar los datos.
    const videojuegoId = Number(formulario.videojuegoId)
    const usuarioId = Number(formulario.usuarioId)
    const puntuacion = Number(formulario.puntuacion)

    if (!Number.isInteger(videojuegoId) || !Number.isInteger(usuarioId)) {
      setErrorLocal('Selecciona un videojuego y un usuario.')
      return
    }

    if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5) {
      setErrorLocal('La puntuación debe ser un número entero entre 1 y 5.')
      return
    }

    if (!formulario.comentario.trim()) {
      setErrorLocal('Escribe un comentario.')
      return
    }

    const exito = await onCrear({
      videojuegoId,
      usuarioId,
      puntuacion,
      comentario: formulario.comentario.trim(),
    })

    if (exito) {
      setFormulario(FORMULARIO_VACIO)
    }
  }

  return (
    <form
      className="formulario"
      onSubmit={manejarEnvio}
      aria-busy={guardando}
    >
      <h3>Publicar una reseña</h3>

      {faltanDatos && (
        <p className="ayuda">
          Para publicar una reseña necesitas al menos un videojuego y un
          usuario registrados.
        </p>
      )}

      <div className="campo">
        <label htmlFor="resenya-videojuego">Videojuego *</label>
        <select
          id="resenya-videojuego"
          name="videojuegoId"
          value={formulario.videojuegoId}
          onChange={manejarCambio}
          disabled={faltanDatos || guardando}
          required
        >
          <option value="">Selecciona un videojuego</option>
          {videojuegos.map((videojuego) => (
            <option key={videojuego.id} value={String(videojuego.id)}>
              {videojuego.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="resenya-usuario">Usuario *</label>
        <select
          id="resenya-usuario"
          name="usuarioId"
          value={formulario.usuarioId}
          onChange={manejarCambio}
          disabled={faltanDatos || guardando}
          required
        >
          <option value="">Selecciona un usuario</option>
          {usuarios.map((usuario) => (
            <option key={usuario.id} value={String(usuario.id)}>
              {usuario.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="resenya-puntuacion">Puntuación (1–5) *</label>
        <input
          id="resenya-puntuacion"
          name="puntuacion"
          type="number"
          min="1"
          max="5"
          step="1"
          value={formulario.puntuacion}
          onChange={manejarCambio}
          disabled={faltanDatos || guardando}
          required
        />
      </div>

      <div className="campo">
        <label htmlFor="resenya-comentario">Comentario *</label>
        <textarea
          id="resenya-comentario"
          name="comentario"
          value={formulario.comentario}
          onChange={manejarCambio}
          placeholder="¿Qué te ha parecido el juego?"
          maxLength={500}
          disabled={faltanDatos || guardando}
          required
        />
        <p className="ayuda">{formulario.comentario.length}/500 caracteres</p>
      </div>

      {errorLocal && (
        <p className="error-local" role="alert">
          {errorLocal}
        </p>
      )}

      <button
        type="submit"
        className="boton primario"
        disabled={faltanDatos || guardando}
      >
        {guardando ? 'Publicando…' : 'Publicar reseña'}
      </button>
    </form>
  )
}

export default ResenyaForm
