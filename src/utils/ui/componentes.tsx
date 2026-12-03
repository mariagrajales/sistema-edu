import { useId, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ButtonHTMLAttributes } from 'react'
import { Icon } from '../atoms/Icon'
import { cn } from '../cn'
import type { IconName } from '../types'

export function Encabezado({
  titulo,
  descripcion,
  icono,
  acciones,
}: {
  titulo: string
  descripcion?: ReactNode
  icono?: IconName
  acciones?: ReactNode
}) {
  return (
    <header className='flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-card)] px-5 py-4 shadow-[var(--shadow-sm)]'>
      <div className='flex min-w-0 items-start gap-3'>
        {icono ? (
          <span className='flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--sa-menta)] text-[var(--sa-on-menta)]'>
            <Icon name={icono} size={20} color='currentColor' />
          </span>
        ) : null}
        <div className='min-w-0'>
          <h1 className='text-2xl leading-tight font-extrabold text-[var(--sa-title)]'>{titulo}</h1>
          {descripcion ? <p className='mt-1 text-sm leading-relaxed text-[var(--sa-muted)]'>{descripcion}</p> : null}
        </div>
      </div>
      {acciones ? <div className='flex flex-wrap items-center gap-2'>{acciones}</div> : null}
    </header>
  )
}

export function Panel({
  titulo,
  descripcion,
  acciones,
  children,
  className,
}: {
  titulo?: string
  descripcion?: ReactNode
  acciones?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-card)] p-5 shadow-[var(--shadow-sm)]', className)}>
      {titulo || acciones ? (
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='min-w-0'>
            {titulo ? <h2 className='text-lg font-extrabold text-[var(--sa-title)]'>{titulo}</h2> : null}
            {descripcion ? <p className='mt-1 text-sm text-[var(--sa-muted)]'>{descripcion}</p> : null}
          </div>
          {acciones ? <div className='flex flex-wrap items-center gap-2'>{acciones}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

type Variante = 'primario' | 'secundario' | 'peligro' | 'enlace'

const variantes: Record<Variante, string> = {
  primario: 'bg-[var(--color-forest)] text-[var(--sa-on-accent)] hover:brightness-95',
  secundario: 'border border-[var(--sa-border)] bg-[var(--sa-field)] text-[var(--color-text-primary)] hover:brightness-95',
  peligro: 'border border-[#C62828] bg-[#FFF4F4] text-[#C62828] hover:brightness-95',
  enlace: 'text-[var(--color-forest)] underline-offset-2 hover:underline px-1',
}

export function Boton({
  variante = 'primario',
  icono,
  cargando,
  children,
  className,
  disabled,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; icono?: IconName; cargando?: boolean }) {
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60',
        variante === 'enlace' ? 'min-h-0' : '',
        variantes[variante],
        className
      )}
      {...rest}
    >
      {icono ? <Icon name={icono} size={16} color='currentColor' /> : null}
      {cargando ? 'Procesando…' : children}
    </button>
  )
}

export type TonoAviso = 'error' | 'exito' | 'info' | 'alerta'

const tonos: Record<TonoAviso, string> = {
  error: 'border-[#C62828] bg-[#FFF4F4] text-[#C62828]',
  exito: 'border-[var(--color-forest)] bg-[var(--sa-menta)] text-[var(--sa-on-menta)]',
  info: 'border-[var(--sa-border)] bg-[var(--sa-field)] text-[var(--color-text-primary)]',
  alerta: 'border-[#B26A00] bg-[#FFF6E5] text-[#7A4A00]',
}

export function Aviso({ tono = 'info', children }: { tono?: TonoAviso; children: ReactNode }) {
  if (children === null || children === undefined || children === false || children === '') return null
  return (
    <div role={tono === 'error' ? 'alert' : 'status'} className={cn('rounded-xl border px-4 py-3 text-sm font-semibold', tonos[tono])}>
      {children}
    </div>
  )
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <p role='status' className='text-sm text-[var(--sa-muted)]'>
      {texto}
    </p>
  )
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className='rounded-xl border border-dashed border-[var(--sa-border)] bg-[var(--sa-field)] px-4 py-6 text-center text-sm text-[var(--sa-muted)]'>{children}</p>
}

export function EstadoConsulta({
  cargando,
  error,
  onReintentar,
}: {
  cargando: boolean
  error: string | null
  onReintentar?: () => void
}) {
  if (cargando) return <Cargando />
  if (error)
    return (
      <div className='flex flex-wrap items-center gap-3'>
        <Aviso tono='error'>{error}</Aviso>
        {onReintentar ? (
          <Boton variante='secundario' icono='refresh' onClick={onReintentar}>
            Reintentar
          </Boton>
        ) : null}
      </div>
    )
  return null
}

const claseControl = (error?: boolean) =>
  cn(
    'w-full min-w-0 rounded-xl border bg-[var(--sa-card)] px-3 text-sm text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)] disabled:opacity-60',
    error ? 'border-[#C62828] ring-1 ring-[#C62828]' : 'border-[var(--sa-input-border)]'
  )

interface BaseCampo {
  etiqueta: string
  requerido?: boolean
  error?: boolean
  ayuda?: ReactNode
  className?: string
}

function Envoltura({ id, etiqueta, requerido, error, ayuda, className, children }: BaseCampo & { id: string; children: ReactNode }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className='text-sm font-bold'>
        {etiqueta}
        {requerido ? <span className='text-[#C62828]'> *</span> : null}
      </label>
      {children}
      {error ? <span className='text-xs font-bold text-[#C62828]'>Revisa este campo.</span> : null}
      {ayuda ? <span className='text-xs text-[var(--sa-muted)]'>{ayuda}</span> : null}
    </div>
  )
}

export function CampoTexto({ etiqueta, requerido, error, ayuda, className, id, ...rest }: BaseCampo & InputHTMLAttributes<HTMLInputElement>) {
  const generado = useId()
  const idCampo = id ?? generado
  return (
    <Envoltura id={idCampo} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda} className={className}>
      <input id={idCampo} aria-invalid={error || undefined} aria-required={requerido || undefined} className={cn(claseControl(error), 'h-11')} {...rest} />
    </Envoltura>
  )
}

export function CampoSelect({
  etiqueta,
  requerido,
  error,
  ayuda,
  className,
  id,
  children,
  ...rest
}: BaseCampo & SelectHTMLAttributes<HTMLSelectElement>) {
  const generado = useId()
  const idCampo = id ?? generado
  return (
    <Envoltura id={idCampo} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda} className={className}>
      <select id={idCampo} aria-invalid={error || undefined} aria-required={requerido || undefined} className={cn(claseControl(error), 'h-11')} {...rest}>
        {children}
      </select>
    </Envoltura>
  )
}

export function CampoArea({ etiqueta, requerido, error, ayuda, className, id, ...rest }: BaseCampo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generado = useId()
  const idCampo = id ?? generado
  return (
    <Envoltura id={idCampo} etiqueta={etiqueta} requerido={requerido} error={error} ayuda={ayuda} className={className}>
      <textarea id={idCampo} aria-invalid={error || undefined} aria-required={requerido || undefined} className={cn(claseControl(error), 'min-h-[96px] resize-y py-2 leading-relaxed')} {...rest} />
    </Envoltura>
  )
}

export function Casilla({
  etiqueta,
  checked,
  onChange,
  disabled,
}: {
  etiqueta: ReactNode
  checked: boolean
  onChange: (valor: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className='flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold'>
      <input type='checkbox' className='h-5 w-5 accent-[var(--color-forest)]' checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>{etiqueta}</span>
    </label>
  )
}

export function Insignia({ children, tono = 'gris' }: { children: ReactNode; tono?: 'gris' | 'verde' | 'rojo' | 'ambar' | 'azul' }) {
  const clases = {
    gris: 'bg-[var(--sa-field)] text-[var(--sa-muted)]',
    verde: 'bg-[var(--sa-menta)] text-[var(--sa-on-menta)]',
    rojo: 'bg-[#FFE5E5] text-[#B71C1C]',
    ambar: 'bg-[#FFF1D6] text-[#7A4A00]',
    azul: 'bg-[var(--sa-sky)] text-[var(--color-text-primary)]',
  }
  return <span className={cn('inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-bold', clases[tono])}>{children}</span>
}

export interface Columna<T> {
  titulo: string
  celda: (fila: T) => ReactNode
  className?: string
}

export function Tabla<T>({
  columnas,
  filas,
  clave,
  vacio = 'Sin registros.',
  seleccionada,
  onSeleccionar,
}: {
  columnas: Columna<T>[]
  filas: T[]
  clave: (fila: T) => string | number
  vacio?: ReactNode
  seleccionada?: string | number | null
  onSeleccionar?: (fila: T) => void
}) {
  if (filas.length === 0) return <Vacio>{vacio}</Vacio>
  return (
    <div className='w-full min-w-0 overflow-x-auto rounded-xl border border-[var(--sa-border)]'>
      <table className='w-full min-w-[560px] border-collapse text-left text-sm'>
        <thead className='bg-[var(--sa-field)] text-xs tracking-wide text-[var(--sa-muted)] uppercase'>
          <tr>
            {columnas.map((columna) => (
              <th key={columna.titulo} scope='col' className={cn('px-3 py-2 font-bold', columna.className)}>
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const id = clave(fila)
            const activa = seleccionada !== undefined && seleccionada === id
            return (
              <tr
                key={id}
                onClick={onSeleccionar ? () => onSeleccionar(fila) : undefined}
                className={cn(
                  'border-t border-[var(--sa-border)] align-top',
                  onSeleccionar ? 'cursor-pointer hover:bg-[var(--sa-field)]' : '',
                  activa ? 'bg-[var(--sa-menta-soft)]' : ''
                )}
              >
                {columnas.map((columna) => (
                  <td key={columna.titulo} className={cn('px-3 py-2', columna.className)}>
                    {columna.celda(fila)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className='flex min-w-0 flex-col'>
      <span className='text-xs font-bold tracking-wide text-[var(--sa-muted)] uppercase'>{etiqueta}</span>
      <span className='text-sm break-words'>{children === null || children === undefined || children === '' ? '—' : children}</span>
    </div>
  )
}

export function Metrica({ etiqueta, valor, icono }: { etiqueta: string; valor: ReactNode; icono?: IconName }) {
  return (
    <div className='flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-card)] p-4 shadow-[var(--shadow-sm)]'>
      {icono ? (
        <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--sa-field)] text-[var(--color-forest)]'>
          <Icon name={icono} size={18} color='currentColor' />
        </span>
      ) : null}
      <div className='min-w-0'>
        <p className='text-xs font-bold tracking-wide text-[var(--sa-muted)] uppercase'>{etiqueta}</p>
        <p className='text-2xl font-extrabold'>{valor}</p>
      </div>
    </div>
  )
}

export function Pestanas<T extends string>({
  opciones,
  valor,
  onCambiar,
}: {
  opciones: { id: T; etiqueta: string }[]
  valor: T
  onCambiar: (id: T) => void
}) {
  return (
    <div role='tablist' className='flex flex-wrap gap-2'>
      {opciones.map((opcion) => (
        <button
          key={opcion.id}
          role='tab'
          type='button'
          aria-selected={valor === opcion.id}
          onClick={() => onCambiar(opcion.id)}
          className={cn(
            'min-h-10 rounded-xl px-4 text-sm font-bold',
            valor === opcion.id
              ? 'bg-[var(--color-forest)] text-[var(--sa-on-accent)]'
              : 'border border-[var(--sa-border)] bg-[var(--sa-field)] hover:brightness-95'
          )}
        >
          {opcion.etiqueta}
        </button>
      ))}
    </div>
  )
}
