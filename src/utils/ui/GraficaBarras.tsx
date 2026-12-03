import { useState } from 'react'

export interface PuntoGrafica {
  etiqueta: string
  valor: number
}

export function GraficaBarras({ titulo, datos, unidad = 'casos' }: { titulo: string; datos: PuntoGrafica[]; unidad?: string }) {
  const [activo, setActivo] = useState<number | null>(null)
  const [verTabla, setVerTabla] = useState(false)
  const maximo = Math.max(1, ...datos.map((d) => d.valor))
  return (
    <figure className='flex min-w-0 flex-col gap-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <figcaption className='text-sm font-extrabold'>{titulo}</figcaption>
        <button type='button' onClick={() => setVerTabla((v) => !v)} className='text-xs font-bold text-[var(--color-forest)] hover:underline'>
          {verTabla ? 'Ver gráfica' : 'Ver tabla'}
        </button>
      </div>
      {datos.length === 0 ? (
        <p className='text-sm text-[var(--sa-muted)]'>Sin datos en el periodo.</p>
      ) : verTabla ? (
        <table className='w-full text-left text-sm'>
          <thead className='text-xs text-[var(--sa-muted)] uppercase'>
            <tr>
              <th className='py-1'>Categoría</th>
              <th className='py-1 text-right'>{unidad}</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d.etiqueta} className='border-t border-[var(--sa-border)]'>
                <td className='py-1'>{d.etiqueta}</td>
                <td className='py-1 text-right tabular-nums'>{d.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className='flex flex-col gap-1' role='list'>
          {datos.map((d, i) => (
            <li
              key={d.etiqueta}
              className='grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_3rem] items-center gap-3 rounded-md px-1 py-1 hover:bg-[var(--sa-field)]'
              onMouseEnter={() => setActivo(i)}
              onMouseLeave={() => setActivo(null)}
              onFocus={() => setActivo(i)}
              onBlur={() => setActivo(null)}
              tabIndex={0}
              aria-label={`${d.etiqueta}: ${d.valor} ${unidad}`}
            >
              <span className='truncate text-xs text-[var(--color-text-primary)]' title={d.etiqueta}>
                {d.etiqueta}
              </span>
              <span className='relative h-3 w-full'>
                <span
                  className='absolute inset-y-0 left-0 rounded-r-[4px] bg-[var(--color-forest)]'
                  style={{ width: `${(d.valor / maximo) * 100}%`, minWidth: d.valor > 0 ? 3 : 0, opacity: activo === null || activo === i ? 1 : 0.45 }}
                />
              </span>
              <span className={`text-right text-xs tabular-nums ${activo === i ? 'font-extrabold' : 'text-[var(--sa-muted)]'}`}>{d.valor}</span>
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
