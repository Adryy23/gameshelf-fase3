import ResenyaItem from './ResenyaItem.jsx'

function ResenyaLista({
  resenyas,
  videojuegos,
  usuarios,
  cargando,
  hayErrorCarga,
  ocupado,
  onEliminar,
}) {
  const videojuegosPorId = new Map(
    videojuegos.map((videojuego) => [videojuego.id, videojuego]),
  )
  const usuariosPorId = new Map(
    usuarios.map((usuario) => [usuario.id, usuario]),
  )

  if (cargando) {
    return (
      <p className="estado" role="status">
        <span className="spinner" aria-hidden="true" />
        Cargando reseñas…
      </p>
    )
  }

  if (hayErrorCarga && resenyas.length === 0) {
    return (
      <p className="estado estado-error">
        No se han podido mostrar las reseñas. Comprueba la conexión con el
        Backend.
      </p>
    )
  }

  if (resenyas.length === 0) {
    return (
      <p className="estado">
        Todavía no hay reseñas. Publica la primera con el formulario.
      </p>
    )
  }

  return (
    <ul className="lista-resenyas">
      {resenyas.map((resenya) => (
        <li key={resenya.id}>
          <ResenyaItem
            resenya={resenya}
            videojuego={videojuegosPorId.get(resenya.videojuegoId)}
            usuario={usuariosPorId.get(resenya.usuarioId)}
            ocupado={ocupado}
            onEliminar={onEliminar}
          />
        </li>
      ))}
    </ul>
  )
}

export default ResenyaLista
