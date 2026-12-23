import { type RefObject, useEffect, useState } from 'react'

/** Pasa a true cuando el elemento entra en la pantalla (o está a punto). Con `unaVez` se queda en true. */
export function useVisible(ref: RefObject<Element | null>, unaVez = true): boolean {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const e = ref.current
    if (!e || (visible && unaVez)) return
    const vigia = new IntersectionObserver(([x]) => setVisible(!!x?.isIntersecting), { rootMargin: '200px' })
    vigia.observe(e)
    return () => vigia.disconnect()
  }, [ref, unaVez, visible])
  return visible
}
