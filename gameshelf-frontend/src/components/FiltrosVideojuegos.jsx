function FiltrosVideojuegos({
  busqueda,
  genero,
  generos,
  onBusqueda,
  onGenero,
  onLimpiar,
}) {
  const hayFiltros = Boolean(busqueda || genero)

  return (
    <div className="filtros" role="search" aria-label="Filtrar videojuegos">
      <div className="campo">
        <label htmlFor="filtro-busqueda">Buscar por nombre</label>
        <input
          id="filtro-busqueda"
          type="search"
          value={busqueda}
          onChange={(evento) => onBusqueda(evento.target.value)}
          placeholder="Ej. Minecraft"
        />
      </div>

      <div className="campo">
        <label htmlFor="filtro-genero">Género</label>
        <select
          id="filtro-genero"
          value={genero}
          onChange={(evento) => onGenero(evento.target.value)}
        >
          <option value="">Todos</option>
          {generos.map((nombreGenero) => (
            <option key={nombreGenero} value={nombreGenero}>
              {nombreGenero}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="boton secundario"
        onClick={onLimpiar}
        disabled={!hayFiltros}
      >
        Limpiar
      </button>
    </div>
  )
}

export default FiltrosVideojuegos
