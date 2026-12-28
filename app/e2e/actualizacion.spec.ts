import { expect, type Page, test } from '@playwright/test'
import { sinBienvenida } from './ayuda'

/** Hace creer a la app que está en Android y responde en lugar del código Java. */
async function simularTelefono(page: Page, falla: boolean) {
  await page.addInitScript((falla) => {
    const w = window as unknown as Record<string, unknown>
    const oyentes: Record<string, (d: unknown) => void> = {}
    w.pedidas = 0
    w.androidBridge = { postMessage() {} }
    w.Capacitor = {
      PluginHeaders: [{ name: 'Actualizaciones', methods: [{ name: 'revisar', rtype: 'promise' }, { name: 'actualizar', rtype: 'promise' }, { name: 'addListener', rtype: 'callback' }] }],
      nativePromise: async (_: string, metodo: string) => {
        if (metodo === 'revisar') return { hayNueva: true, nombre: '9.0.0', novedades: 'Novedad de prueba.' }
        w.pedidas = (w.pedidas as number) + 1
        oyentes.progreso?.({ porciento: 40 })
        await new Promise((r) => setTimeout(r, 1500))
        if (falla) throw new Error('No se pudo descargar. Revisa tu conexión.')
        oyentes.instalando?.({})
        return new Promise(() => {}) // Android cierra la app: nunca contesta
      },
      nativeCallback: (_: string, __: string, o: { eventName: string }, f: (d: unknown) => void) => { oyentes[o.eventName] = f; return '1' },
    }
  }, falla)
}

test('avisa de la versión nueva, muestra el avance e instala', async ({ page }) => {
  await simularTelefono(page, false)
  await sinBienvenida(page)
  await expect(page.getByText('Versión 9.0.0 disponible')).toBeVisible()
  await page.screenshot({ path: 'test-results/pantallas/actualizar.png', animations: 'disabled' })
  await page.getByRole('button', { name: 'Descargar e instalar' }).dblclick()
  await expect(page.getByText('Descargando, 40 %')).toBeVisible()
  await page.screenshot({ path: 'test-results/pantallas/actualizando.png', animations: 'disabled' })
  await expect(page.getByText(/Instalando\. La app se cerrará/)).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { pedidas: number }).pedidas)).toBe(1)
})

test('si la descarga falla, dice por qué y deja reintentar', async ({ page }) => {
  await simularTelefono(page, true)
  await page.goto('/ajustes?ver=version')
  await page.getByRole('button', { name: 'Descargar e instalar' }).click()
  await expect(page.getByRole('alert')).toHaveText('No se pudo descargar. Revisa tu conexión.')
  await expect(page.getByRole('button', { name: 'Descargar e instalar' })).toBeEnabled()
})

test('no se instala en mitad de un entrenamiento', async ({ page }) => {
  await simularTelefono(page, false)
  await page.goto('/rutinas')
  await page.getByRole('button', { name: 'Entrenar sin rutina' }).click()
  await page.getByRole('button', { name: 'Volver', exact: true }).click()
  await page.getByRole('link', { name: 'Perfil' }).click()
  await page.getByRole('link', { name: /^Versión/ }).click()
  await expect(page.getByRole('button', { name: 'Termina primero tu entrenamiento' })).toBeDisabled()
})
