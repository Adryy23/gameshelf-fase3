function VideojuegoCard({
  videojuego,
  totalResenyas,
  media,
  ocupado,
  onEditar,
  onEliminar,
}) {
  const textoMedia = media === null ? 'sin reseñas' : `${media} de 5`

  return (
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
          aria-label={`Nota media: ${textoMedia}`}
          title={`Nota media: ${textoMedia}`}
        >
          {media ?? '—'} <span aria-hidden="true">★</span>
        </div>
      </div>

      <p className="resenya-resumen">
        {totalResenyas === 0
          ? 'Sin reseñas todavía.'
          : `${totalResenyas} ${totalResenyas === 1 ? 'reseña' : 'reseñas'} · media ${media}/5`}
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
  )
}

export default VideojuegoCard
