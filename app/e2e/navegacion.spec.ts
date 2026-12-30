import { expect, test } from '@playwright/test'
import { sinBienvenida } from './ayuda'

test('la barra inferior abre cada sección', async ({ page }) => {
  await sinBienvenida(page)
  const barra = page.getByRole('navigation', { name: 'Principal' })
  for (const [enlace, titulo] of [['Rutinas', 'Rutinas'], ['Calendario', new Date().toLocaleDateString('es', { month: 'long' })], ['Progreso', 'Tu progreso'], ['Perfil', 'Perfil'], ['Inicio', 'A entrenar']] as const) {
    await barra.getByRole('link', { name: enlace }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo, { ignoreCase: true })
    await expect(barra.getByRole('link', { name: enlace })).toHaveAttribute('aria-current', 'page')
  }
})

test('atrás vuelve a Inicio desde cualquier pestaña, y a la pestaña desde Ejercicios', async ({ page }) => {
  await sinBienvenida(page)
  const barra = page.getByRole('navigation', { name: 'Principal' })
  await barra.getByRole('link', { name: 'Progreso' }).click()
  await barra.getByRole('link', { name: 'Rutinas' }).click()
  await page.getByRole('main').getByRole('link', { name: 'Ejercicios' }).click()
  await expect(barra.getByRole('link', { name: 'Rutinas' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('listitem').first().getByRole('button').click()
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page).toHaveURL('/ejercicios')
  await page.goBack()
  await expect(page).toHaveURL('/')
})

test('el calendario cambia de mes y deja elegir un día', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 10))
  await page.goto('/calendario')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Diciembre')
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Enero')
  await expect(page.getByText('2027, 0 días entrenados')).toBeVisible()
  await page.getByRole('button', { name: /^Viernes 1 de enero/ }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Viernes 1 de enero')
  await page.getByRole('button', { name: 'Hoy', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Miércoles 23 de diciembre')
  // Desde Inicio se abre en el día que tocas
  await sinBienvenida(page)
  await page.getByRole('link', { name: /^Martes 22 de diciembre/ }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Martes 22 de diciembre')
})

test('ninguna tarjeta corta su contenido en pantallas bajas', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 })
  await sinBienvenida(page)
  const cortadas = await page.locator('main > section').evaluateAll((s) => s.filter((e) => getComputedStyle(e).overflowY === 'hidden').filter((e) => [...e.querySelectorAll('a, h2')].some((h) => h.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom - 8)).length)
  expect(cortadas).toBe(0)
})

test('nada se sale por los lados, ni en un teléfono estrecho', async ({ page }) => {
  const errores: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()) })
  page.on('pageerror', (e) => errores.push(e.message))
  await sinBienvenida(page)
  for (const width of [360, 412]) {
    await page.setViewportSize({ width, height: 800 })
    for (const ruta of ['/', '/rutinas', '/rutinas/nueva', '/entrenar', '/ejercicios', '/ejercicios/nuevo', '/ejercicios/sentadilla', '/progreso', '/progreso?ver=records', '/progreso?ver=cuerpo', '/medidas', '/fotos', '/pasos', '/objetivos', '/calendario', '/perfil', '/companero', '/ajustes?ver=aspecto', '/ajustes?ver=alarma', '/ajustes?ver=entreno', '/ajustes?ver=copia', '/ajustes?ver=version', '/bienvenida']) {
      await page.goto(ruta)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const sobra = await page.evaluate(() => Math.max(...[...document.querySelectorAll('html, main')].map((e) => e.scrollWidth - e.clientWidth)))
      expect(sobra, `${ruta} a ${width}px`).toBe(0)
      if (width === 412) await page.screenshot({ path: `test-results/pantallas${ruta === '/' ? '/vacia-inicio' : ruta.replace('/', '/vacia-').replace('?ver=', '-')}.png`, animations: 'disabled' })
    }
  }
  expect(errores).toEqual([])
})
