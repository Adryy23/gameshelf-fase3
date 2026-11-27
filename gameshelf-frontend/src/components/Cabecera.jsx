import ClaveEdicion from './ClaveEdicion.jsx'

function Cabecera({
  clave,
  apiUrl,
  estadoApi,
  onGuardarClave,
  onOlvidarClave,
}) {
  const textoEstado = {
    cargando: 'Conectando con la API…',
    ok: 'API conectada',
    error: 'Sin conexión con la API',
  }[estadoApi]

  return (
    <header className="cabecera">
      <div className="cabecera-contenido">
        <div className="marca">
          <span className="logo" aria-hidden="true">
            GS
          </span>
          <div>
            <p className="eyebrow">Proyecto incremental · Fase 3</p>
            <h1>GameShelf</h1>
            <p className="subtitulo">
              Tu biblioteca de videojuegos y las reseñas de la comunidad.
            </p>
          </div>
        </div>

        <div className="estado-api" aria-live="polite">
          <span className={`punto punto-${estadoApi}`} aria-hidden="true" />
          <span>{textoEstado}</span>
          <code>{apiUrl}</code>
        </div>
      </div>

      <ClaveEdicion
        clave={clave}
        onGuardar={onGuardarClave}
        onOlvidar={onOlvidarClave}
      />
    </header>
  )
}

export default Cabecera
