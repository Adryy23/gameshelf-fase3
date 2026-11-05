function ResenyaLista({
  resenyas,
  videojuegos,
  usuarios,
  cargando,
  hayErrorCarga,
  ocupado,
  onEliminar,
}) {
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
      {resenyas.map((resenya) => {
        const videojuego = videojuegos.find(
          (item) => item.id === resenya.videojuegoId,
        )
        const usuario = usuarios.find((item) => item.id === resenya.usuarioId)

        return (
          <li key={resenya.id}>
            <article className="tarjeta-resenya">
              <div className="resenya-cabecera">
                <h3>{videojuego ? videojuego.nombre : 'Videojuego eliminado'}</h3>
                <span
                  className="estrellas"
                  aria-label={`${resenya.puntuacion} de 5 estrellas`}
                >
                  <span aria-hidden="true">
                    {'★'.repeat(resenya.puntuacion)}
                    {'☆'.repeat(5 - resenya.puntuacion)}
                  </span>
                </span>
              </div>

              <p className="resenya-comentario">{resenya.comentario}</p>

              <div className="resenya-pie">
                <span>{usuario ? usuario.nombre : 'Usuario desconocido'}</span>
                <button
                  type="button"
                  className="boton peligro-suave boton-pequeno"
                  onClick={() => onEliminar(resenya)}
                  disabled={ocupado}
                >
                  Eliminar reseña
                </button>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

export default ResenyaLista
