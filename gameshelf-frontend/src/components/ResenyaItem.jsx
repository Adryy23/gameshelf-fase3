function ResenyaItem({
  resenya,
  videojuego,
  usuario,
  ocupado,
  onEliminar,
}) {
  const estrellasLlenas = '★'.repeat(resenya.puntuacion)
  const estrellasVacias = '☆'.repeat(5 - resenya.puntuacion)

  return (
    <article className="tarjeta-resenya">
      <div className="resenya-cabecera">
        <h3>{videojuego ? videojuego.nombre : 'Videojuego eliminado'}</h3>
        <span
          className="estrellas"
          aria-label={`${resenya.puntuacion} de 5 estrellas`}
        >
          <span aria-hidden="true">
            {estrellasLlenas}
            {estrellasVacias}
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
  )
}

export default ResenyaItem
