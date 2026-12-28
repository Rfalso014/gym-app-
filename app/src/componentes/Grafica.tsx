import { useState } from 'react'
import { num } from '../dominio/numeros'
import type { Punto } from '../dominio/progreso'

type Props = { puntos: Punto[]; tipo: 'linea' | 'barras'; unidad: string; meta?: number; nombre: string }

const ANCHO = 340
const ALTO = 150
const IZQ = 40 // hueco para los números del eje

/** Valores redondos para el eje: 0, 5, 10… en vez de 0, 4,37, 8,74 */
export function escala(min: number, max: number, saltoMinimo = 0): number[] {
  const bruto = (max - min || Math.abs(max) || 1) / 3
  const base = 10 ** Math.floor(Math.log10(bruto))
  const salto = Math.max(saltoMinimo, [1, 2, 2.5, 5, 10].map((m) => m * base).find((s) => s >= bruto)!)
  const lista: number[] = []
  for (let v = Math.floor(min / salto) * salto; ; v += salto) { lista.push(Math.round(v * 1000) / 1000); if (v >= max - 1e-9) break }
  return lista
}

/** Gráfica propia en SVG. Toca cualquier columna para leer su valor exacto. */
export function Grafica({ puntos, tipo, unidad, meta, nombre }: Props) {
  const [tocado, setTocado] = useState<number>()
  const conDato = puntos.flatMap((p, i) => (p.valor === undefined ? [] : [{ ...p, valor: p.valor, i }]))
  if (!conDato.length) return null
  const visto = conDato.find((p) => p.i === tocado) ?? conDato.at(-1)!
  const valores = conDato.map((p) => p.valor)
  // Las barras siempre parten de 0: si no, una diferencia pequeña parecería enorme
  const marcas = escala(tipo === 'barras' ? 0 : Math.min(...valores, meta ?? Infinity), Math.max(...valores, meta ?? 0, tipo === 'barras' ? 1 : -Infinity), tipo === 'barras' ? 1 : 0) // nadie hace medio entrenamiento
  const min = marcas[0]!
  const max = marcas.at(-1)! === min ? min + 1 : marcas.at(-1)!
  const y = (v: number) => 10 + (ALTO - 20) * (1 - (v - min) / (max - min))
  const columna = (ANCHO - IZQ) / puntos.length
  const x = (i: number) => IZQ + columna * (i + 0.5)
  const barra = Math.min(24, columna - 2)
  const cadaCuantas = Math.ceil(puntos.length / 8) // no más de 8 etiquetas, para que no se pisen

  return (
    <figure className="flex flex-col gap-2">
      <figcaption aria-live="polite" className="flex items-baseline gap-2"><strong className="text-2xl font-semibold tabular-nums">{num(visto.valor)} {unidad}</strong><span className="text-sm text-gris">{visto.detalle}</span></figcaption>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO + 20}`} className="w-full overflow-visible" role="img" aria-label={`${nombre}: de ${num(valores[0]!)} a ${num(valores.at(-1)!)} ${unidad}`}>
        {marcas.map((m) => <g key={m}><line x1={IZQ} x2={ANCHO} y1={y(m)} y2={y(m)} stroke="var(--pista)" /><text x={IZQ - 6} y={y(m) + 4} textAnchor="end" fontSize="11" fill="var(--gris)">{max >= 10_000 && m ? `${num(m / 1000)}k` : num(m)}</text></g>)}
        {meta !== undefined && <><line x1={IZQ} x2={ANCHO} y1={y(meta)} y2={y(meta)} stroke="var(--tinta)" strokeWidth="1.5" strokeDasharray="5 4" /><text x={ANCHO} y={y(meta) - 5} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--tinta)">Meta</text></>}
        {tipo === 'linea' && conDato.length > 1 && <polygon points={`${x(conDato[0]!.i)},${y(min)} ${conDato.map((p) => `${x(p.i)},${y(p.valor)}`).join(' ')} ${x(conDato.at(-1)!.i)},${y(min)}`} fill="var(--acento)" opacity=".12" />}
        {tipo === 'linea' && <polyline points={conDato.map((p) => `${x(p.i)},${y(p.valor)}`).join(' ')} fill="none" stroke="var(--acento)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
        {conDato.map((p) => {
          const si = p.i === visto.i
          if (tipo === 'linea') return si || conDato.length < 15 ? <circle key={p.i} cx={x(p.i)} cy={y(p.valor)} r={si ? 6 : 4} fill="var(--acento)" stroke="var(--fondo)" strokeWidth="2" /> : null
          const alto = y(min) - y(p.valor)
          const r = Math.min(4, alto, barra / 2)
          return alto > 0 && <path key={p.i} fill={si ? 'var(--acento)' : 'var(--ayuda)'} d={`M${x(p.i) - barra / 2} ${y(min)}v${r - alto}q0 ${-r} ${r} ${-r}h${barra - 2 * r}q${r} 0 ${r} ${r}v${alto - r}z`} />
        })}
        {puntos.map((p, i) => (puntos.length - 1 - i) % cadaCuantas === 0 && <text key={i} x={x(i)} y={ALTO + 14} textAnchor="middle" fontSize="11" fill="var(--gris)">{p.etiqueta}</text>)}
        {/* Zonas invisibles, más grandes que el punto, para acertar con el dedo */}
        {conDato.map((p) => <rect key={p.i} x={x(p.i) - columna / 2} y={0} width={columna} height={ALTO + 20} fill="transparent" onClick={() => setTocado(p.i)} onPointerEnter={() => setTocado(p.i)} />)}
      </svg>
      {/* Los mismos datos como lista, para lectores de pantalla */}
      <ul className="sr-only">{conDato.map((p) => <li key={p.i}>{p.detalle}: {num(p.valor)} {unidad}</li>)}</ul>
    </figure>
  )
}

/** `clara`: para ponerla sobre una tarjeta de color, donde el gris no se distingue. */
export function Barra({ parte, nombre, clara }: { parte: number; nombre: string; clara?: boolean }) {
  const p = Math.round(Math.min(1, Math.max(0, parte)) * 100)
  return <div role="progressbar" aria-label={nombre} aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} className={`h-2.5 overflow-hidden rounded-full ${clara ? 'bg-fondo' : 'bg-pista'}`}><div className="crece h-full rounded-full bg-acento" style={{ width: `${p}%` }} /></div>
}
