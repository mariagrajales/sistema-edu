import { Icon } from '../atoms/Icon'
import { useCicloEscolar } from '../services/cicloEscolar'
import { useTamanoTexto } from '../hooks/useTamanoTexto'

export function SelectorCiclo() {
  const { ciclos, seleccionado, seleccionar } = useCicloEscolar()
  return (
    <label className='inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-card)] px-3 text-[12px] font-semibold'>
      <Icon name='calendar' size={16} color='var(--sa-muted)' className='shrink-0' />
      <span className='sr-only'>Ciclo escolar</span>
      <select
        aria-label='Ciclo escolar'
        value={seleccionado ?? ''}
        onChange={(e) => seleccionar(e.target.value)}
        className='bg-transparent text-[12px] font-semibold outline-none'
      >
        {ciclos.length === 0 ? <option value=''>Ciclo escolar</option> : null}
        {ciclos.map((ciclo) => (
          <option key={ciclo.label} value={ciclo.label}>
            Ciclo {ciclo.label}
            {ciclo.active ? ' (activo)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

export function ControlTamanoTexto() {
  const { tamano, puedeAumentar, puedeDisminuir, aumentar, disminuir, restablecer } = useTamanoTexto()
  const clase =
    'inline-flex h-11 min-w-11 items-center justify-center px-2 text-[13px] font-extrabold disabled:opacity-40 hover:bg-[var(--sa-field)]'
  return (
    <div role='group' aria-label='Tamaño de texto' className='inline-flex h-11 shrink-0 items-center overflow-hidden rounded-xl border border-[var(--sa-border)] bg-[var(--sa-card)]'>
      <button type='button' className={clase} onClick={disminuir} disabled={!puedeDisminuir} aria-label='Reducir tamaño de texto'>
        A−
      </button>
      <button type='button' className={`${clase} border-x border-[var(--sa-border)] text-[11px]`} onClick={restablecer} aria-label={`Tamaño de texto ${tamano}%. Restablecer`}>
        {tamano}%
      </button>
      <button type='button' className={clase} onClick={aumentar} disabled={!puedeAumentar} aria-label='Aumentar tamaño de texto'>
        A+
      </button>
    </div>
  )
}

export function EnlaceCambiarContrasena() {
  return (
    <a
      href='#cuenta/contrasena'
      className='inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-card)] px-3 text-[12px] font-semibold hover:bg-[var(--sa-field)]'
    >
      <Icon name='key' size={16} color='currentColor' className='shrink-0' />
      Cambiar contraseña
    </a>
  )
}
