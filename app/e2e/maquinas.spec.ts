import { expect, type Page, test } from '@playwright/test'
import { sinBienvenida } from './ayuda'

const foto = (p: Page, n: string) => p.screenshot({ path: `test-results/pantallas/${n}.png`, animations: 'disabled' })

test('de la guía de máquinas a un ejercicio, y sus pestañas', async ({ page }) => {
  await sinBienvenida(page)
  await page.goto('/ejercicios')
  await foto(page, 'ejercicios-guia')
  await page.getByRole('link', { name: /Guía de máquinas/ }).click()
  await expect(page.getByRole('listitem')).toHaveCount(27)
  await foto(page, 'maquinas')
  await page.getByRole('group', { name: 'Grupo muscular' }).getByRole('button', { name: 'Espalda' }).click()
  await page.getByRole('link', { name: /^Polea alta/ }).click()
  await expect(page.getByRole('list', { name: 'Cómo se ajusta' }).getByRole('listitem')).toHaveCount(4)
  await foto(page, 'maquina')
  await page.getByRole('button', { name: 'Ver los 16' }).click()
  await page.getByRole('link', { name: /^Jalón supino en polea/ }).click()

  await expect(page.getByText('Antes de empezar')).toBeVisible()
  await expect(page.getByText(/^Agarre supino/)).toBeVisible()
  await foto(page, 'ficha-pasos')
  await page.getByRole('button', { name: 'Errores', exact: true }).click()
  await expect(page.getByText('Encoger los hombros.')).toBeVisible()
  await foto(page, 'ficha-errores')
  await page.getByRole('button', { name: 'Máquina', exact: true }).click()
  await expect(page.getByText('Pasador del peso')).toBeVisible()
  await foto(page, 'ficha-maquina')
  await page.getByRole('link', { name: 'Otros ejercicios en esta máquina' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Polea alta' })).toBeVisible()
})

test('sin máquina no hay pestaña, y una dirección mala vuelve a la lista', async ({ page }) => {
  await sinBienvenida(page)
  await page.goto('/ejercicios/press-banca')
  await expect(page.getByRole('button', { name: 'Errores', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Máquina', exact: true })).toHaveCount(0)
  await page.goto('/maquinas/no-existe')
  await expect(page.getByRole('heading', { level: 1, name: 'Máquinas' })).toBeVisible()
})

test('en modo oscuro las máquinas se distinguen', async ({ page }) => {
  await sinBienvenida(page)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/maquinas')
  await expect(page.getByRole('listitem').first()).toBeVisible()
  await foto(page, 'oscuro-maquinas')
  await page.goto('/maquinas/multipower')
  await foto(page, 'oscuro-maquina')
})
