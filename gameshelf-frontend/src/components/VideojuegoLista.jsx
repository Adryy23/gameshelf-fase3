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
            <article className="tarjeta-videojuego">
              <div className="tarjeta-cabecera">
                <div>
                  <h3>{videojuego.nombre}</h3>
                  <p className="meta">
                    <span className="etiqueta">{videojuego.genero}</span>
                    <span className="etiqueta etiqueta-plataforma">
                      {videojuego.plataforma}
                    </span>
                  </p>
                </div>

                <div
                  className="puntuacion"
                  aria-label={`Nota media: ${media === null ? 'sin reseñas' : `${media} de 5`}`}
                  title={`Nota media: ${media === null ? 'sin reseñas' : `${media} de 5`}`}
                >
                  {media ?? '—'} <span aria-hidden="true">★</span>
                </div>
              </div>

              <p className="resenya-resumen">
                {resenyasDelJuego.length === 0
                  ? 'Sin reseñas todavía.'
                  : `${resenyasDelJuego.length} ${
                      resenyasDelJuego.length === 1 ? 'reseña' : 'reseñas'
                    } · media ${media}/5`}
              </p>

              <div className="tarjeta-acciones">
                <button
                  type="button"
                  className="boton secundario boton-pequeno"
                  onClick={() => onEditar(videojuego)}
                  disabled={ocupado}
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="boton peligro-suave boton-pequeno"
                  onClick={() => onEliminar(videojuego)}
                  disabled={ocupado}
                >
                  Eliminar
                </button>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

export default VideojuegoLista
