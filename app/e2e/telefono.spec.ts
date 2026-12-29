import { mkdirSync, writeFileSync } from 'node:fs'
import { expect, type Page, test } from '@playwright/test'
import sharp from 'sharp'

type Falso = { ordenes: [string, Record<string, unknown>][]; respuestas: Record<string, unknown>; avisar: (evento: string) => void }

/** Hace creer a la app que está en Android. Apunta cada orden y contesta lo que diga `respuestas`. */
async function simularTelefono(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Falso & Record<string, unknown>
    const oyentes: Record<string, (d: unknown) => void> = {}
    w.ordenes = []
    w.respuestas = {
      'Alarma.estado': { fin: 0, saltado: false }, 'Alarma.pantallaBloqueada': { permitida: false }, 'Widgets.tomarRuta': {}, 'Widgets.poner': { pedido: false },
      'LocalNotifications.checkPermissions': { display: 'granted' }, 'Telefono.pasosDisponibles': { disponible: true }, 'Telefono.activarPasos': { concedido: true },
      'Tonos.canalAvisos': { id: 'avisos-1' }, 'Retratos.lista': { nombres: [] }, 'Tonos.elegir': { uri: 'content://media/internal/audio/media/7', nombre: 'Amanecer' }, 'Tonos.elegirAudio': { uri: 'content://media/external_primary/audio/media/9', nombre: 'Mi canción' },
      'Telefono.leerPasos': { pasos: [null, null, null, null, null, null, null, null, 1234] },
    }
    w.avisar = (evento: string) => oyentes[evento]?.({})
    const plugin = (name: string, metodos: string[]) => ({ name, methods: [...metodos.map((m) => ({ name: m, rtype: 'promise' })), { name: 'addListener', rtype: 'callback' }] })
    w.androidBridge = { postMessage() {} }
    w.Capacitor = {
      PluginHeaders: [
        plugin('Alarma', ['programar', 'cancelar', 'estado', 'pantallaBloqueada', 'permitirPantallaBloqueada']), plugin('Tonos', ['elegir', 'elegirAudio', 'olvidar', 'tocar', 'callar', 'canalAvisos']), plugin('Recordatorios', ['guardar', 'probar']), plugin('Retratos', ['lista', 'guardar', 'pintar', 'terminar']), plugin('Widgets', ['guardar', 'poner', 'tomarRuta']),
        plugin('Telefono', ['pasosDisponibles', 'activarPasos', 'desactivarPasos', 'leerPasos', 'mantenerEncendida']), plugin('LocalNotifications', ['checkPermissions', 'createChannel', 'deleteChannel', 'cancel', 'schedule']), plugin('App', []),
      ],
      nativePromise: async (p: string, m: string, o: Record<string, unknown>) => {
        w.ordenes.push([`${p}.${m}`, JSON.parse(JSON.stringify(o ?? {}))])
        const r = w.respuestas[`${p}.${m}`]
        if (typeof r === 'string') throw new Error(r)
        return r ?? {}
      },
      nativeCallback: (_: string, __: string, o: { eventName: string }, f: (d: unknown) => void) => { oyentes[o.eventName] = f; return '1' },
    }
  })
}
const ultima = (p: Page, orden: string) => p.evaluate((n) => (window as unknown as Falso).ordenes.filter(([x]) => x === n).at(-1)?.[1], orden)
const volverALaApp = (p: Page) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

test('la alarma de Android recibe la hora, el sonido y lo que toca, y sus botones llegan a la app', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/ajustes?ver=alarma')
  await page.getByRole('radio', { name: 'Gong' }).click()
  await expect(page.getByText(/Android no deja que la alarma se vea/)).toBeVisible()
  await page.goto('/rutinas')
  await page.getByRole('button', { name: 'Entrenar sin rutina' }).click()
  await page.getByRole('main').getByRole('button', { name: 'Añadir ejercicio' }).click()
  await page.getByRole('dialog').getByRole('listitem').first().getByRole('button').click()
  await page.getByRole('button', { name: 'Elegir', exact: true }).click()
  const antes = Date.now()
  await page.getByRole('button', { name: 'Serie 1 hecha' }).click()
  await expect.poll(() => ultima(page, 'Alarma.programar')).toMatchObject({ total: 90, despues: 'Aperturas en polea, serie 2', sonido: 'Gong', tono: '', suena: true, vibra: true })
  const { fin } = (await ultima(page, 'Alarma.programar')) as { fin: number }
  expect(fin - antes).toBeGreaterThan(89_000)

  // «+15 s» tres veces, pulsado fuera de la app
  await page.evaluate((f) => { (window as unknown as Falso).respuestas['Alarma.estado'] = { fin: f + 45_000, saltado: false } }, fin)
  await volverALaApp(page)
  await expect(page.getByRole('timer')).toHaveText(/^2:[01]\d$/)
  // «Saltar», pulsado con la app abierta detrás de los avisos
  await page.evaluate(() => { (window as unknown as Falso).respuestas['Alarma.estado'] = { fin: 0, saltado: true }; (window as unknown as Falso).avisar('cambio') })
  await expect(page.getByText('¡A por otra!')).toBeVisible()
})

test('los pasos se leen al activarlos, suben al caminar y avisan si Android los para', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/pasos')
  await page.getByRole('button', { name: 'Activar contador' }).click()
  await expect(page.getByText('1.234', { exact: true }).first()).toBeVisible()
  await expect.poll(async () => JSON.parse(((await ultima(page, 'Widgets.guardar')) as { resumen: string }).resumen).pasos.total).toBe(1234)
  await page.evaluate(() => { const w = window as unknown as Falso; w.respuestas['Telefono.leerPasos'] = { pasos: [null, null, null, null, null, null, null, null, 1300] }; w.avisar('pasos') })
  await expect(page.getByText('1.300', { exact: true }).first()).toBeVisible({ timeout: 8000 })

  await page.addInitScript(() => { (window as unknown as Falso).respuestas['Telefono.leerPasos'] = 'Falta el permiso «Actividad física».' })
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('El contador se ha parado')
  await expect(page.getByText('1.300', { exact: true }).first()).toBeVisible() // no se pierde lo contado
})

test('un widget abre su pantalla, y solo si es una de la app', async ({ page }) => {
  await simularTelefono(page)
  await page.addInitScript(() => { (window as unknown as Falso).respuestas['Widgets.tomarRuta'] = { ruta: '/pasos' } })
  await page.goto('/ajustes?ver=widgets')
  await expect(page).toHaveURL('/pasos')
  await page.addInitScript(() => { (window as unknown as Falso).respuestas['Widgets.tomarRuta'] = { ruta: '//otra.web' } })
  await page.goto('/ajustes?ver=widgets')
  await page.getByRole('button', { name: /^Rutina de hoy/ }).click()
  await expect(page.getByText(/toca Widgets y busca/)).toBeVisible()
  await expect(page).toHaveURL('/ajustes?ver=widgets')
  await page.screenshot({ path: 'test-results/pantallas/ajustes-android.png', animations: 'disabled' })
})

test('la alarma puede sonar con un tono del teléfono o con un audio tuyo', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/ajustes?ver=alarma')
  await page.getByRole('button', { name: 'Un audio tuyo' }).click()
  await expect(page.getByText('Elegido: Mi canción')).toBeVisible()
  await expect.poll(() => ultima(page, 'Tonos.tocar')).toMatchObject({ segundos: 5 }) // se oye al elegirlo
  await page.getByRole('button', { name: 'Un tono de tu teléfono' }).click()
  await expect(page.getByText('Elegido: Amanecer')).toBeVisible()
  // La copia del audio que ya no se usa, se borra
  await expect.poll(() => ultima(page, 'Tonos.olvidar')).toMatchObject({ uri: 'content://media/external_primary/audio/media/9' })
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  await page.screenshot({ path: 'test-results/pantallas/tono-alarma.png', animations: 'disabled' })
  await page.goto('/perfil')
  await expect(page.getByRole('link', { name: /^Alarma del descanso/ })).toContainText('Amanecer')
  await page.goto('/ajustes?ver=alarma')
  await page.getByRole('radio', { name: 'Suave' }).click()
  await expect(page.getByText('Elegido:')).toHaveCount(0)
})

test('el recordatorio dice tu mensaje el día de esa rutina, con tu compañero y tu tono', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/rutinas/nueva')
  await page.getByLabel('Nombre').fill('Espalda')
  await page.getByRole('button', { name: 'martes' }).click()
  await page.getByRole('button', { name: 'Guardar rutina' }).click()
  await expect(page.getByRole('heading', { name: 'Espalda' })).toBeVisible()
  await page.goto('/perfil')
  await page.getByRole('link', { name: /^Tu compañero/ }).click()
  await page.getByRole('button', { name: 'Persona 4' }).click()
  await expect(page.getByRole('button', { name: 'Persona 4' })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/ajustes?ver=avisos')
  await page.getByRole('switch', { name: /Avisarme/ }).click()
  await page.getByRole('textbox', { name: /^Espalda/ }).fill('Hoy espalda. ¡A por las dominadas!')
  const plan = async () => JSON.parse(((await ultima(page, 'Recordatorios.guardar')) as { plan: string } | undefined)?.plan ?? '{}')
  await expect.poll(plan).toMatchObject({ canal: 'avisos-1', clave: expect.stringMatching(/^[0-9a-f]{8}$/), dias: [null, { titulo: 'Hoy toca: Espalda', texto: 'Hoy espalda. ¡A por las dominadas!' }, null, null, null, null, null] })
  await page.getByRole('button', { name: /^Tono/ }).click()
  await page.getByRole('button', { name: 'Un tono de tu teléfono' }).click()
  await expect.poll(() => ultima(page, 'Tonos.canalAvisos')).toMatchObject({ tono: 'content://media/internal/audio/media/7' })
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click()
  await page.screenshot({ path: 'test-results/pantallas/recordatorios.png', animations: 'disabled' })
  await page.getByRole('button', { name: 'Probar este aviso' }).click()
  await expect.poll(() => ultima(page, 'Recordatorios.probar'), { timeout: 20_000 }).toMatchObject({ canal: 'avisos-1', clave: expect.stringMatching(/^[0-9a-f]{8}$/), aviso: { titulo: 'Hoy toca: Espalda' } })
  // Editar la rutina no borra el mensaje
  await page.reload()
  await expect(page.getByRole('textbox', { name: /^Espalda/ })).toHaveValue('Hoy espalda. ¡A por las dominadas!')
})

test('tu compañero se cambia a tu gusto y el teléfono crea sus imágenes', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/rutinas/nueva')
  await page.getByLabel('Nombre').fill('Brazos')
  await page.getByRole('button', { name: 'lunes' }).click()
  await page.getByRole('button', { name: 'Guardar rutina' }).click()
  await expect(page.getByRole('heading', { name: 'Brazos' })).toBeVisible()
  await page.goto('/ajustes?ver=avisos')
  await page.getByRole('switch', { name: /Avisarme/ }).click()

  await page.goto('/companero')
  const elegir = async (nombre: string) => { await page.getByRole('button', { name: nombre, exact: true }).click(); await expect(page.getByRole('button', { name: nombre, exact: true })).toHaveAttribute('aria-pressed', 'true') }
  const foto = (n: string) => page.screenshot({ path: `test-results/pantallas/companero-${n}.png`, animations: 'disabled' })
  await elegir('Persona 11')
  await elegir('Morena')
  await page.getByLabel('Nombre').fill('Rocky')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rocky')
  await foto('persona')
  await elegir('Pelo')
  await elegir('Rizado')
  await elegir('Pelirrojo')
  await foto('pelo')
  await elegir('Cara')
  await elegir('Grandes')
  await elegir('Sonrisa')
  await elegir('Pecas')
  await page.locator('main').evaluate((m) => m.scrollTo(0, 0))
  await foto('cara')
  await elegir('Ropa')
  await elegir('Camiseta')
  await page.getByRole('group', { name: 'Color de arriba' }).getByRole('button', { name: 'Rojo' }).click()
  await elegir('Estrella')
  await foto('ropa')
  await elegir('Extras')
  await elegir('Gafas de sol')
  await elegir('Cinta')
  await foto('extras')

  // Las imágenes: la cara, las quietas y el recordatorio animado
  type Orden = { nombre: string; datos: string }
  await expect.poll(() => ultima(page, 'Retratos.terminar'), { timeout: 25_000 }).toBeTruthy()
  const { clave } = (await ultima(page, 'Retratos.terminar')) as { clave: string }
  const hechas = (await page.evaluate(() => (window as unknown as Falso).ordenes.filter(([n]) => n === 'Retratos.guardar').map(([, o]) => o))) as unknown as Orden[]
  const mias = hechas.filter((h) => h.nombre.startsWith(clave))
  expect(mias.map((h) => h.nombre.slice(9)).sort()).toEqual(['aviso_biceps', 'cara_normal', 'figura_biceps', 'figura_descanso', 'figura_normal'])
  mkdirSync('test-results/retratos', { recursive: true })
  for (const h of mias) writeFileSync(`test-results/retratos/${h.nombre.slice(9)}.webp`, Buffer.from(h.datos, 'base64'))
  const video = Buffer.from(mias.find((h) => h.nombre.endsWith('aviso_biceps'))!.datos, 'base64')
  expect(await sharp(video, { pages: -1 }).metadata()).toMatchObject({ pages: 40, width: 480, pageHeight: 240, loop: 0 })
  // La cara lleva su fondo claro hasta la esquina
  const cara = await sharp(Buffer.from(mias.find((h) => h.nombre.endsWith('cara_normal'))!.datos, 'base64')).raw().toBuffer()
  expect(cara[1]).toBeGreaterThan(200)
  // Se mueve: una imagen del principio y otra de la mitad no son iguales
  const [una, otra] = await Promise.all([0, 20].map((p) => sharp(video, { page: p }).raw().toBuffer()))
  expect(una!.filter((v, i) => Math.abs(v - otra![i]!) > 40).length).toBeGreaterThan(5000)
  expect(video.length).toBeLessThan(700_000)
  await expect.poll(async () => JSON.parse(((await ultima(page, 'Widgets.guardar')) as { resumen: string }).resumen).clave).toBe(clave)

  // «Sorpréndeme» se puede deshacer
  await page.getByRole('button', { name: 'Sorpréndeme' }).click()
  await page.getByRole('button', { name: 'Volver al de antes' }).click()
  await expect(page.getByRole('button', { name: 'Cinta' })).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await page.getByRole('button', { name: 'Ropa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Camiseta', exact: true })).toHaveAttribute('aria-pressed', 'true')
})
