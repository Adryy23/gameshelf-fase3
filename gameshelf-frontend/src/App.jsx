import { useEffect, useState } from 'react'
import Aviso from './components/Aviso.jsx'
import Cabecera from './components/Cabecera.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import FiltrosVideojuegos from './components/FiltrosVideojuegos.jsx'
import ResenyaForm from './components/ResenyaForm.jsx'
import ResenyaLista from './components/ResenyaLista.jsx'
import VideojuegoForm from './components/VideojuegoForm.jsx'
import VideojuegoLista from './components/VideojuegoLista.jsx'
import {
  API_URL,
  actualizarVideojuego,
  crearResenya,
  crearVideojuego,
  eliminarResenya,
  eliminarVideojuego,
  listarResenyas,
  listarUsuarios,
  listarVideojuegos,
  obtenerMensajeError,
} from './services/api.js'
import { guardarClaveSesion, leerClaveSesion } from './utils/sessionStorage.js'
import './App.css'

function App() {
  const [videojuegos, setVideojuegos] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [resenyas, setResenyas] = useState([])

  const [cargando, setCargando] = useState(true)
  const [recarga, setRecarga] = useState(0)
  const [errorCarga, setErrorCarga] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [aviso, setAviso] = useState('')

  const [clave, setClave] = useState(leerClaveSesion)
  const [accionEnCurso, setAccionEnCurso] = useState('')

  const [videojuegoEditando, setVideojuegoEditando] = useState(null)
  const [confirmacion, setConfirmacion] = useState(null)

  const [busqueda, setBusqueda] = useState('')
  const [genero, setGenero] = useState('')

  // Carga las tres colecciones. El efecto se repite cuando cambia "recarga",
  // que es lo que provoca el botón "Recargar datos".
  useEffect(() => {
    let cancelado = false

    async function cargarDatos() {
      setCargando(true)
      setErrorCarga('')

      const [resultadoVideojuegos, resultadoUsuarios, resultadoResenyas] =
        await Promise.allSettled([
          listarVideojuegos(),
          listarUsuarios(),
          listarResenyas(),
        ])

      if (cancelado) {
        return
      }

      const fallos = []

      if (resultadoVideojuegos.status === 'fulfilled') {
        setVideojuegos(resultadoVideojuegos.value)
      } else {
        fallos.push(
          `videojuegos (${obtenerMensajeError(resultadoVideojuegos.reason)})`,
        )
      }

      if (resultadoUsuarios.status === 'fulfilled') {
        setUsuarios(resultadoUsuarios.value)
      } else {
        fallos.push(`usuarios (${obtenerMensajeError(resultadoUsuarios.reason)})`)
      }

      if (resultadoResenyas.status === 'fulfilled') {
        setResenyas(resultadoResenyas.value)
      } else {
        fallos.push(`reseñas (${obtenerMensajeError(resultadoResenyas.reason)})`)
      }

      if (fallos.length > 0) {
        setErrorCarga(
          `No se han podido cargar todos los datos: ${fallos.join('; ')}.`,
        )
      }

      setCargando(false)
    }

    cargarDatos()

    return () => {
      cancelado = true
    }
  }, [recarga])

  const estadoApi = cargando ? 'cargando' : errorCarga ? 'error' : 'ok'

  // Envuelve una acción de escritura en el tratamiento común de errores.
  async function ejecutarAccion(nombre, operacion) {
    setAccionEnCurso(nombre)
    setErrorAccion('')
    setAviso('')

    try {
      await operacion()
      return true
    } catch (error) {
      setErrorAccion(obtenerMensajeError(error))
      return false
    } finally {
      setAccionEnCurso('')
    }
  }

  function guardarClave(nuevaClave) {
    const claveLimpia = nuevaClave.trim()
    setClave(claveLimpia)
    guardarClaveSesion(claveLimpia)
    setErrorAccion('')
    setAviso(
      claveLimpia
        ? 'Clave guardada en sessionStorage para esta pestaña.'
        : 'Clave eliminada de esta pestaña. La aplicación queda en modo lectura.',
    )
  }

  function olvidarClave() {
    guardarClave('')
  }

  async function manejarCrearVideojuego(datos) {
    return ejecutarAccion('crear-videojuego', async () => {
      const nuevo = await crearVideojuego(datos, clave)
      setVideojuegos((actuales) => [...actuales, nuevo])
      setAviso(`«${nuevo.nombre}» se ha añadido a la biblioteca.`)
    })
  }

  async function manejarEditarVideojuego(datos) {
    if (!videojuegoEditando) {
      return false
    }

    const id = videojuegoEditando.id

    return ejecutarAccion('editar-videojuego', async () => {
      const actualizado = await actualizarVideojuego(id, datos, clave)
      setVideojuegos((actuales) =>
        actuales.map((videojuego) =>
          videojuego.id === id ? actualizado : videojuego,
        ),
      )
      setVideojuegoEditando(null)
      setAviso(`«${actualizado.nombre}» se ha actualizado.`)
    })
  }

  function manejarGuardarVideojuego(datos) {
    if (videojuegoEditando) {
      return manejarEditarVideojuego(datos)
    }

    return manejarCrearVideojuego(datos)
  }

  async function manejarCrearResenya(datos) {
    return ejecutarAccion('crear-resenya', async () => {
      const nueva = await crearResenya(datos, clave)
      setResenyas((actuales) => [...actuales, nueva])
      setAviso('Reseña publicada correctamente.')
    })
  }

  function solicitarEliminarVideojuego(videojuego) {
    setConfirmacion({
      tipo: 'videojuego',
      id: videojuego.id,
      nombre: videojuego.nombre,
      titulo: `Eliminar «${videojuego.nombre}»`,
      mensaje:
        'También se eliminarán sus reseñas asociadas. Esta acción no se puede deshacer.',
    })
  }

  function solicitarEliminarResenya(resenya) {
    setConfirmacion({
      tipo: 'resenya',
      id: resenya.id,
      nombre: 'la reseña',
      titulo: 'Eliminar reseña',
      mensaje: 'La reseña desaparecerá de la biblioteca. Esta acción no se puede deshacer.',
    })
  }

  function cancelarConfirmacion() {
    setConfirmacion(null)
  }

  async function confirmarEliminacion() {
    if (!confirmacion) {
      return
    }

    const { tipo, id, nombre } = confirmacion

    if (tipo === 'videojuego') {
      const resenyasBorradas = resenyas.filter(
        (resenya) => resenya.videojuegoId === id,
      ).length

      await ejecutarAccion('eliminar-videojuego', async () => {
        await eliminarVideojuego(id, clave)
        setVideojuegos((actuales) =>
          actuales.filter((videojuego) => videojuego.id !== id),
        )
        setResenyas((actuales) =>
          actuales.filter((resenya) => resenya.videojuegoId !== id),
        )
        setVideojuegoEditando((actual) =>
          actual && actual.id === id ? null : actual,
        )
        setAviso(
          resenyasBorradas > 0
            ? `«${nombre}» se ha eliminado junto con ${resenyasBorradas} reseña(s).`
            : `«${nombre}» se ha eliminado.`,
        )
      })
    } else {
      await ejecutarAccion('eliminar-resenya', async () => {
        await eliminarResenya(id, clave)
        setResenyas((actuales) =>
          actuales.filter((resenya) => resenya.id !== id),
        )
        setAviso('Reseña eliminada correctamente.')
      })
    }

    setConfirmacion(null)
  }

  const generos = [...new Set(videojuegos.map((videojuego) => videojuego.genero))]
    .sort((a, b) => a.localeCompare(b, 'es'))

  const terminoBusqueda = busqueda.trim().toLowerCase()
  const videojuegosVisibles = videojuegos
    .filter(
      (videojuego) =>
        !terminoBusqueda ||
        videojuego.nombre.toLowerCase().includes(terminoBusqueda),
    )
    .filter((videojuego) => !genero || videojuego.genero === genero)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  const resenyasVisibles = [...resenyas].sort((a, b) => b.id - a.id)

  const mediaGeneral =
    resenyas.length > 0
      ? (
          resenyas.reduce((total, resenya) => total + resenya.puntuacion, 0) /
          resenyas.length
        ).toFixed(1)
      : '—'

  const hayFiltros = Boolean(terminoBusqueda || genero)
  const ocupado = Boolean(accionEnCurso)
  const eliminando =
    accionEnCurso === 'eliminar-videojuego' ||
    accionEnCurso === 'eliminar-resenya'

  return (
    <div className="app">
      <Cabecera
        clave={clave}
        apiUrl={API_URL}
        estadoApi={estadoApi}
        onGuardarClave={guardarClave}
        onOlvidarClave={olvidarClave}
      />

      <main className="contenedor">
        <section className="resumen" aria-label="Resumen de GameShelf">
          <div className="dato">
            <strong>{videojuegos.length}</strong>
            <span>videojuegos</span>
          </div>
          <div className="dato">
            <strong>{resenyas.length}</strong>
            <span>reseñas</span>
          </div>
          <div className="dato">
            <strong>{usuarios.length}</strong>
            <span>jugadores</span>
          </div>
          <div className="dato">
            <strong>{mediaGeneral}</strong>
            <span>nota media</span>
          </div>
        </section>

        <Aviso
          tipo="error"
          mensaje={errorCarga}
          onCerrar={() => setErrorCarga('')}
        />
        <Aviso
          tipo="error"
          mensaje={errorAccion}
          onCerrar={() => setErrorAccion('')}
        />
        <Aviso tipo="exito" mensaje={aviso} onCerrar={() => setAviso('')} />

        <section
          id="biblioteca"
          className="panel"
          aria-labelledby="titulo-biblioteca"
        >
          <div className="panel-cabecera">
            <div>
              <h2 id="titulo-biblioteca">Biblioteca</h2>
              <p>
                Consulta, filtra, añade, edita y elimina videojuegos. Las
                lecturas son públicas; las escrituras piden la clave.
              </p>
            </div>
            <button
              type="button"
              className="boton secundario"
              onClick={() => setRecarga((valor) => valor + 1)}
              disabled={cargando}
            >
              {cargando ? 'Cargando…' : 'Recargar datos'}
            </button>
          </div>

          <div className="biblioteca-grid">
            <VideojuegoForm
              key={
                videojuegoEditando
                  ? `editar-${videojuegoEditando.id}`
                  : 'nuevo'
              }
              videojuegoEditando={videojuegoEditando}
              guardando={
                accionEnCurso === 'crear-videojuego' ||
                accionEnCurso === 'editar-videojuego'
              }
              onGuardar={manejarGuardarVideojuego}
              onCancelar={() => setVideojuegoEditando(null)}
            />

            <div>
              <FiltrosVideojuegos
                busqueda={busqueda}
                genero={genero}
                generos={generos}
                onBusqueda={setBusqueda}
                onGenero={setGenero}
                onLimpiar={() => {
                  setBusqueda('')
                  setGenero('')
                }}
              />

              <VideojuegoLista
                videojuegos={videojuegosVisibles}
                resenyas={resenyas}
                cargando={cargando}
                hayErrorCarga={Boolean(errorCarga)}
                hayFiltros={hayFiltros}
                ocupado={ocupado}
                onEditar={setVideojuegoEditando}
                onEliminar={solicitarEliminarVideojuego}
              />
            </div>
          </div>
        </section>

        <section
          id="resenyas"
          className="panel"
          aria-labelledby="titulo-resenyas"
        >
          <div className="panel-cabecera">
            <div>
              <h2 id="titulo-resenyas">Reseñas</h2>
              <p>
                La puntuación se convierte a número antes de enviarse a la API.
                Cada reseña relaciona un videojuego y un usuario.
              </p>
            </div>
          </div>

          <div className="resenyas-grid">
            <ResenyaForm
              videojuegos={videojuegos}
              usuarios={usuarios}
              guardando={accionEnCurso === 'crear-resenya'}
              onCrear={manejarCrearResenya}
            />

            <ResenyaLista
              resenyas={resenyasVisibles}
              videojuegos={videojuegos}
              usuarios={usuarios}
              cargando={cargando}
              hayErrorCarga={Boolean(errorCarga)}
              ocupado={ocupado}
              onEliminar={solicitarEliminarResenya}
            />
          </div>
        </section>
      </main>

      <footer className="pie">
        <span>GameShelf · Proyecto incremental Fase 2</span>
        <span>React + Vite · API Express + Prisma + SQLite</span>
      </footer>

      <ConfirmDialog
        abierto={Boolean(confirmacion)}
        titulo={confirmacion?.titulo || ''}
        mensaje={confirmacion?.mensaje || ''}
        procesando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={cancelarConfirmacion}
      />
    </div>
  )
}

export default App
