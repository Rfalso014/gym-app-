import { expect, type Page, test } from '@playwright/test'
import { sinBienvenida } from './ayuda'

const foto = (p: Page, n: string) => p.screenshot({ path: `test-results/pantallas/${n}.png`, animations: 'disabled' })
const fondo = (p: Page) => p.evaluate(() => getComputedStyle(document.body).backgroundColor)

test('la primera vez pide los datos, crea rutinas y no vuelve a aparecer', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 23, 10)) // miércoles
  await page.goto('/')
  await expect(page).toHaveURL('/bienvenida')
  await foto(page, 'intro-1')
  await page.getByRole('button', { name: 'Empezar' }).click()
  await foto(page, 'intro-2')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await foto(page, 'intro-3')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByLabel('Tu nombre').fill('Ana')
  await page.getByLabel('Fecha de nacimiento').fill('1998-12-24')
  await expect(page.getByText('Tienes 27 años')).toBeVisible() // los cumple mañana
  await page.getByLabel('Fecha de nacimiento').fill('1998-12-23')
  await expect(page.getByText('Tienes 28 años')).toBeVisible()
  await foto(page, 'intro-4')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByLabel('Peso, kg').fill('70,5')
  await page.getByLabel('Altura, cm').fill('172')
  await page.getByRole('button', { name: 'Paso anterior' }).click()
  await expect(page.getByLabel('Tu nombre')).toHaveValue('Ana')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await expect(page.getByLabel('Peso, kg')).toHaveValue('70,5')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('button', { name: /^Ganar fuerza/ }).click()
  await page.getByRole('group', { name: 'Días por semana' }).getByRole('button', { name: '3' }).click()
  await foto(page, 'intro-6')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('button', { name: 'León' }).click()
  await foto(page, 'intro-7')
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await foto(page, 'intro-8')
  await page.getByRole('button', { name: 'Entrar en la app' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hola, Ana')
  await expect(page.getByText('70,5 kg')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Empezar Espalda y bíceps' })).toBeVisible() // la del miércoles
  await foto(page, 'inicio-nuevo')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hola, Ana')
  await page.goto('/perfil')
  await expect(page.getByText('28 años')).toBeVisible()
  await expect(page.getByText('León')).toBeVisible()
  await expect(page.getByText('70,5 kg, 172 cm')).toBeVisible()
  await foto(page, 'perfil')
  await page.goto('/rutinas')
  await expect(page.getByRole('link', { name: /Lun Pecho y tríceps/ })).toBeVisible()
  await foto(page, 'rutinas')
  // Repetir la introducción no duplica las rutinas ni el peso
  await page.goto('/perfil')
  await page.getByRole('button', { name: /Ver la introducción/ }).click()
  await page.getByRole('button', { name: 'Saltar' }).click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('button', { name: 'Entrar en la app' }).click()
  await page.goto('/rutinas')
  await expect(page.getByRole('button', { name: /^Empezar/ })).toHaveCount(3)
})

test('modo oscuro: se elige, se recuerda y sigue al teléfono en automático', async ({ page }) => {
  await sinBienvenida(page)
  await page.goto('/ajustes')
  expect(await fondo(page)).toBe('rgb(255, 255, 255)')
  await page.getByRole('button', { name: 'Oscuro' }).click()
  await expect.poll(() => fondo(page)).toBe('rgb(15, 23, 18)')
  for (const [ruta, n] of [['/', 'inicio'], ['/rutinas', 'rutinas'], ['/ejercicios/sentadilla', 'ficha'], ['/objetivos', 'metas'], ['/perfil', 'perfil'], ['/pasos', 'pasos'], ['/ajustes', 'ajustes']] as const) {
    await page.goto(ruta)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await fondo(page)).toBe('rgb(15, 23, 18)')
    await page.waitForTimeout(500)
    await foto(page, `oscuro-${n}`)
  }
  await page.goto('/rutinas')
  await page.getByRole('button', { name: 'Entrenar sin rutina' }).click()
  await page.getByRole('main').getByRole('button', { name: 'Añadir ejercicio' }).click()
  await page.getByRole('dialog').getByRole('listitem').nth(2).getByRole('button').click()
  await foto(page, 'oscuro-serie')
  await page.getByRole('button', { name: 'Serie 1 hecha' }).click()
  await foto(page, 'oscuro-descanso')
  await page.goto('/ajustes')
  await page.getByRole('button', { name: 'Automático' }).click()
  await expect.poll(() => fondo(page)).toBe('rgb(255, 255, 255)')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => fondo(page)).toBe('rgb(15, 23, 18)')
})

test('el sonido de la alarma se oye al elegirlo y al acabar el descanso', async ({ page }) => {
  // Se anota qué archivos se piden y cuántas veces suena algo
  await page.addInitScript(() => {
    const w = window as unknown as { sonados: number }
    w.sonados = 0
    const empezar = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...a: []) { w.sonados++; return empezar.apply(this, a) }
  })
  const pedidos: string[] = []
  page.on('request', (r) => { if (r.url().endsWith('.wav')) pedidos.push(r.url().split('/').at(-1)!) })
  const sonados = () => page.evaluate(() => (window as unknown as { sonados: number }).sonados)
  await page.goto('/ajustes')
  await page.getByRole('radio', { name: 'Gong' }).click()
  await expect(page.getByRole('radio', { name: 'Gong' })).toBeChecked()
  await expect.poll(sonados).toBe(1)
  expect(pedidos).toEqual(['gong.wav'])

  await page.goto('/rutinas')
  await page.getByRole('button', { name: 'Entrenar sin rutina' }).click()
  await page.getByRole('main').getByRole('button', { name: 'Añadir ejercicio' }).click()
  await page.getByRole('dialog').getByRole('listitem').first().getByRole('button').click()
  await page.getByRole('button', { name: 'Serie 1 hecha' }).click()
  await expect(page.getByRole('button', { name: 'Sonido: Gong' })).toBeVisible()
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: '−15 s' }).click()
  await expect(page.getByRole('timer')).toHaveText(/0:1\d/)
  await expect(page.getByText('¡A por otra!')).toBeVisible({ timeout: 20_000 })
  await expect.poll(sonados).toBe(1)
  expect(pedidos).toEqual(['gong.wav', 'gong.wav'])
})
