import VideojuegoCard from './VideojuegoCard.jsx'

function VideojuegoLista({
  videojuegos,
  resenyas,
  cargando,
  hayErrorCarga,
  hayFiltros,
  ocupado,
  onEditar,
  onEliminar,
}) {
  if (cargando) {
    return (
      <p className="estado" role="status">
        <span className="spinner" aria-hidden="true" />
        Cargando videojuegos…
      </p>
    )
  }

  if (hayErrorCarga && videojuegos.length === 0) {
    return (
      <p className="estado estado-error">
        No se han podido mostrar los videojuegos. Comprueba que el Backend está
        en marcha y pulsa «Recargar datos».
      </p>
    )
  }

  if (videojuegos.length === 0) {
    return (
      <p className="estado">
        {hayFiltros
          ? 'Ningún videojuego coincide con los filtros.'
          : 'La biblioteca está vacía. Añade el primer videojuego con el formulario.'}
      </p>
    )
  }

  return (
    <ul className="lista-videojuegos">
      {videojuegos.map((videojuego) => {
        const resenyasDelJuego = resenyas.filter(
          (resenya) => resenya.videojuegoId === videojuego.id,
        )
        const media =
          resenyasDelJuego.length > 0
            ? (
                resenyasDelJuego.reduce(
                  (total, resenya) => total + resenya.puntuacion,
                  0,
                ) / resenyasDelJuego.length
              ).toFixed(1)
            : null

        return (
          <li key={videojuego.id}>
            <VideojuegoCard
              videojuego={videojuego}
              totalResenyas={resenyasDelJuego.length}
              media={media}
              ocupado={ocupado}
              onEditar={onEditar}
              onEliminar={onEliminar}
            />
          </li>
        )
      })}
    </ul>
  )
}

export default VideojuegoLista
