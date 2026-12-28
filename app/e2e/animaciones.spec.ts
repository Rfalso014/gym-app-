import { expect, type Page, test } from '@playwright/test'

// Un GIF de 1×1 con dos cuadros: rojo y después azul
const GIF = 'data:image/gif;base64,' + Buffer.from(
  '474946383961010001008000 00ff0000 0000ff 21ff0b4e45545343415045322e300301000000 21f904000a000000 2c00000000010001000002024401 00 21f904000a000000 2c000000000100010000 02024c0100 3b'.replaceAll(' ', ''), 'hex').toString('base64')

// El mismo, pero cada cuadro dura 1 segundo: así son las posturas de ExerciseDB
const GIF_LENTO = Buffer.from(Buffer.from(GIF.split(',')[1]!, 'base64').toString('hex').replaceAll('21f904000a00', '21f904006400'), 'hex')

/** Hace creer a la app que está en Android y responde en lugar de AnimacionesPlugin.java. */
async function simularTelefono(page: Page, fallos = 0, gif = GIF) {
  await page.addInitScript(([gif, fallos]) => {
    const w = window as unknown as { pedidas: string[]; androidBridge: unknown; Capacitor: unknown }
    let quedan = fallos
    w.pedidas = []
    w.androidBridge = { postMessage() {} }
    w.Capacitor = {
      PluginHeaders: [{ name: 'Animaciones', methods: [{ name: 'animacion', rtype: 'promise' }, { name: 'pasos', rtype: 'promise' }] }],
      nativePromise: async (_: string, metodo: string, o: { codigo: string }) => {
        if (metodo === 'pasos') return { pasos: ['Stand tall.', 'Lift slowly.'] }
        w.pedidas.push(o.codigo)
        if (quedan-- > 0) throw Object.assign(new Error('Sin red'), { code: 'SIN_CONEXION' })
        return { archivo: gif }
      },
    }
  }, [gif, fallos] as const)
}
const pedidas = (p: Page) => p.evaluate(() => (window as unknown as { pedidas: string[] }).pedidas)

test('la lista completa descarga solo lo que se ve y crece al bajar', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/ejercicios')
  await expect(page.getByText('1.285 ejercicios')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(30)
  await expect(page.locator('canvas').first()).toBeVisible()
  // Las miniaturas son el primer cuadro, quieto
  await expect.poll(() => page.locator('canvas').first().evaluate((c: HTMLCanvasElement) => [...c.getContext('2d')!.getImageData(0, 0, 1, 1).data])).toEqual([255, 0, 0, 255])
  expect((await pedidas(page)).length).toBeLessThan(20)
  await page.getByRole('listitem').last().scrollIntoViewIfNeeded()
  await expect(page.getByRole('listitem')).toHaveCount(60)

  await page.getByRole('group', { name: 'Grupo muscular' }).getByRole('button', { name: 'Pecho' }).click()
  await page.getByLabel('Equipo').selectOption('Pesa rusa')
  await expect(page.getByRole('listitem').first()).toContainText('Pecho, pesa rusa')
  await page.getByLabel('Buscar ejercicio').fill('flexion explosiva')
  await expect(page.getByText('1 ejercicio', { exact: true })).toBeVisible()
})

test('la ficha muestra la animación, se puede pausar y cita la fuente', async ({ page }) => {
  await simularTelefono(page)
  await page.goto('/ejercicios')
  await page.getByLabel('Buscar ejercicio').fill('press arnold con mancuernas')
  await page.getByRole('listitem').getByRole('button').click()
  await expect(page.getByRole('img', { name: 'Animación de Press Arnold con mancuernas' })).toBeVisible()
  await expect(page.getByText('Lift slowly.')).toBeVisible()
  await expect(page.getByText('En inglés')).toBeVisible()
  await expect(page.getByRole('link', { name: /ExerciseDB, de AscendAPI/ })).toHaveAttribute('href', 'https://ascendapi.com')
  await page.getByRole('button', { name: 'Pausar animación' }).click()
  await expect(page.getByRole('img', { name: /^Animación/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Reproducir animación' }).click()
  await expect(page.getByRole('img', { name: /^Animación/ })).toBeVisible()

  // Los básicos conservan sus instrucciones en español
  await page.goto('/ejercicios/plancha')
  await expect(page.getByText('Muestra una variante parecida')).toBeVisible()
  await expect(page.getByText('Apoya los antebrazos con los codos bajo los hombros.')).toBeVisible()
  await expect(page.getByText('En inglés')).toHaveCount(0)
})

test('las posturas se alternan sin mezclarse y dice cuál se ve', async ({ page }) => {
  // Como en el teléfono: el archivo llega desde la propia app
  await page.route('**/guardado.gif', (r) => r.fulfill({ contentType: 'image/gif', body: GIF_LENTO }))
  await simularTelefono(page, 0, '/guardado.gif')
  await page.goto('/ejercicios/sentadilla')
  const animacion = page.getByRole('img', { name: 'Animación de Sentadilla' })
  await expect(animacion.locator('canvas')).toHaveCount(2)
  const colores = await animacion.locator('canvas').evaluateAll((l) => l.map((c) => [...(c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, 1, 1).data].slice(0, 3)))
  expect(colores).toEqual([[255, 0, 0], [0, 0, 255]])
  await expect(page.getByText('Posición 2')).toBeVisible()
  await expect(page.getByText('Posición 1')).toBeVisible()
})

test('sin internet lo explica y deja reintentar', async ({ page }) => {
  await simularTelefono(page, 1)
  await page.goto('/ejercicios/sentadilla')
  await expect(page.getByText('Necesitas internet la primera vez')).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('img', { name: 'Animación de Sentadilla' })).toBeVisible()
})
