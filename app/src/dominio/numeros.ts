/** 32.5 → «32,5» · 6240 → «6.240» */
export function num(n: number, decimales = 1): string {
  // useGrouping «always»: sin esto, el español escribe 6240 sin punto
  return n.toLocaleString('es', { maximumFractionDigits: decimales, useGrouping: 'always' })
}

/** Lee lo que se escribe a mano: acepta coma o punto. Devuelve undefined si no es un número. */
export function leerNumero(texto: string): number | undefined {
  const limpio = texto.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(limpio)) return undefined
  return Number(limpio)
}

/** 65 → «1:05» · 3700 → «1:01:40» */
export function reloj(segundos: number): string {
  const s = Math.max(0, Math.round(segundos))
  const dos = (n: number) => String(n).padStart(2, '0')
  const horas = Math.floor(s / 3600)
  const min = Math.floor((s % 3600) / 60)
  return horas ? `${horas}:${dos(min)}:${dos(s % 60)}` : `${min}:${dos(s % 60)}`
}
