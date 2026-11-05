function Aviso({ tipo = 'info', mensaje, onCerrar }) {
  if (!mensaje) {
    return null
  }

  return (
    <div
      className={`aviso aviso-${tipo}`}
      role={tipo === 'error' ? 'alert' : 'status'}
    >
      <p>{mensaje}</p>
      {onCerrar && (
        <button type="button" onClick={onCerrar} aria-label="Cerrar aviso">
          ×
        </button>
      )}
    </div>
  )
}

export default Aviso
