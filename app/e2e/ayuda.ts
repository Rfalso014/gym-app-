import { expect, type Page } from '@playwright/test'

/** Cada prueba empieza con la app recién instalada: se salta la bienvenida para llegar a Inicio. */
export async function sinBienvenida(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Saltar' }).click()
  await page.getByRole('button', { name: 'Más tarde' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A entrenar')
}
