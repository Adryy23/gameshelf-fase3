import { useEffect } from 'react'

function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  procesando,
  onConfirmar,
  onCancelar,
}) {
  useEffect(() => {
    if (!abierto) {
      return undefined
    }

    function manejarTecla(evento) {
      if (evento.key === 'Escape' && !procesando) {
        onCancelar()
      }
    }

    document.addEventListener('keydown', manejarTecla)
    return () => document.removeEventListener('keydown', manejarTecla)
  }, [abierto, procesando, onCancelar])

  if (!abierto) {
    return null
  }

  function manejarFondo(evento) {
    if (evento.target === evento.currentTarget && !procesando) {
      onCancelar()
    }
  }

  return (
    <div className="modal-fondo" role="presentation" onMouseDown={manejarFondo}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        aria-describedby="modal-mensaje"
      >
        <h2 id="modal-titulo">{titulo}</h2>
        <p id="modal-mensaje">{mensaje}</p>

        <div className="modal-acciones">
          <button
            type="button"
            className="boton secundario"
            onClick={onCancelar}
            disabled={procesando}
            autoFocus
          >
            Cancelar
          </button>
          <button
            type="button"
            className="boton peligro"
            onClick={onConfirmar}
            disabled={procesando}
          >
            {procesando ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
