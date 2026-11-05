import { useState } from 'react'

function ClaveEdicion({ clave, onGuardar, onOlvidar }) {
  const [valor, setValor] = useState(clave)

  function manejarEnvio(evento) {
    evento.preventDefault()
    onGuardar(valor)
  }

  function manejarOlvido() {
    setValor('')
    onOlvidar()
  }

  return (
    <form className="clave" onSubmit={manejarEnvio}>
      <div className="clave-cabecera">
        <label htmlFor="clave-edicion">Clave de edición</label>
        <span className={clave ? 'chip chip-ok' : 'chip'}>
          {clave ? 'Clave activa en esta pestaña' : 'Solo lectura'}
        </span>
      </div>

      <div className="clave-fila">
        <input
          id="clave-edicion"
          type="password"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          placeholder="Introduce la clave para crear, editar o eliminar"
          autoComplete="off"
          aria-describedby="ayuda-clave"
        />
        <button
          type="submit"
          className="boton primario"
          disabled={!valor.trim()}
        >
          {clave ? 'Actualizar' : 'Guardar'}
        </button>
        {clave && (
          <button
            type="button"
            className="boton secundario"
            onClick={manejarOlvido}
          >
            Olvidar
          </button>
        )}
      </div>

      <p id="ayuda-clave" className="ayuda">
        Se guarda en <code>sessionStorage</code>, no en el código. Las lecturas
        son públicas; las escrituras envían la cabecera{' '}
        <code>x-api-key</code>.
      </p>
    </form>
  )
}

export default ClaveEdicion
