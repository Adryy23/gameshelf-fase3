import { useState } from 'react'

const FORMULARIO_VACIO = {
  nombre: '',
  genero: '',
  plataforma: '',
}

const GENEROS = [
  'Acción',
  'Aventura',
  'Deportes',
  'Estrategia',
  'Plataformas',
  'RPG',
  'Shooter',
  'Simulación',
  'Supervivencia',
  'Terror',
  'Otro',
]

const PLATAFORMAS = [
  'PC',
  'PlayStation 5',
  'Xbox Series X|S',
  'Nintendo Switch',
  'Steam Deck',
  'Móvil',
  'Otra',
]

function VideojuegoForm({
  videojuegoEditando,
  guardando,
  onGuardar,
  onCancelar,
}) {
  const [formulario, setFormulario] = useState(() => {
    if (!videojuegoEditando) {
      return FORMULARIO_VACIO
    }

    return {
      nombre: videojuegoEditando.nombre,
      genero: videojuegoEditando.genero,
      plataforma: videojuegoEditando.plataforma,
    }
  })
  const [errorLocal, setErrorLocal] = useState('')

  const editando = Boolean(videojuegoEditando)

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setFormulario((anterior) => ({ ...anterior, [name]: value }))
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setErrorLocal('')

    const datos = {
      nombre: formulario.nombre.trim(),
      genero: formulario.genero,
      plataforma: formulario.plataforma,
    }

    if (!datos.nombre || !datos.genero || !datos.plataforma) {
      setErrorLocal('Completa el nombre, el género y la plataforma.')
      return
    }

    const exito = await onGuardar(datos)

    if (exito && !editando) {
      setFormulario(FORMULARIO_VACIO)
    }
  }

  return (
    <form
      id="form-videojuego"
      className="formulario"
      onSubmit={manejarEnvio}
      aria-busy={guardando}
    >
      <h3>{editando ? 'Editar videojuego' : 'Añadir videojuego'}</h3>

      <div className="campo">
        <label htmlFor="videojuego-nombre">Nombre *</label>
        <input
          id="videojuego-nombre"
          name="nombre"
          type="text"
          value={formulario.nombre}
          onChange={manejarCambio}
          placeholder="Ej. Hades"
          maxLength={80}
          required
        />
      </div>

      <div className="campo">
        <label htmlFor="videojuego-genero">Género *</label>
        <select
          id="videojuego-genero"
          name="genero"
          value={formulario.genero}
          onChange={manejarCambio}
          required
        >
          <option value="">Selecciona un género</option>
          {GENEROS.map((genero) => (
            <option key={genero} value={genero}>
              {genero}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label htmlFor="videojuego-plataforma">Plataforma *</label>
        <select
          id="videojuego-plataforma"
          name="plataforma"
          value={formulario.plataforma}
          onChange={manejarCambio}
          required
        >
          <option value="">Selecciona una plataforma</option>
          {PLATAFORMAS.map((plataforma) => (
            <option key={plataforma} value={plataforma}>
              {plataforma}
            </option>
          ))}
        </select>
      </div>

      {errorLocal && (
        <p className="error-local" role="alert">
          {errorLocal}
        </p>
      )}

      <div className="acciones-formulario">
        <button
          type="submit"
          className="boton primario"
          disabled={guardando}
        >
          {guardando
            ? 'Guardando…'
            : editando
              ? 'Guardar cambios'
              : 'Añadir videojuego'}
        </button>

        {editando && (
          <button
            type="button"
            className="boton secundario"
            onClick={onCancelar}
            disabled={guardando}
          >
            Cancelar
          </button>
        )}
      </div>

      <p className="ayuda">Los campos con * son obligatorios.</p>
    </form>
  )
}

export default VideojuegoForm
