import { test, expect, type Page } from '@playwright/test'
import { STORAGE_KEY } from '../src/storage'

async function setup(page: Page) {
  await page.goto('./')
  await page.getByLabel('Name', { exact: true }).fill('Avery')
  await page.getByText('Select gender').click()
  await page.getByRole('option', { name: 'Prefer not to say' }).click()
  await page.getByLabel('Age', { exact: true }).fill('31')
  await page.getByLabel('Height', { exact: true }).fill('170')
  await page.getByRole('button', { name: 'Get started' }).click()
  await expect(page.getByRole('heading', { name: 'Log your first weight' })).toBeVisible()
}

async function log(page: Page, value: string) {
  await page.getByLabel('Weight', { exact: true }).fill(value)
  await page.getByRole('button', { name: 'Save weight' }).click()
}

test('creates a profile, logs, inspects, edits and deletes locally', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (req) => requests.push(req.url()))
  await setup(page)
  await log(page, '72.34')
  await expect(page.getByText('Use 1–700 kg with up to one decimal place.')).toBeVisible()
  await log(page, '68,5')
  await expect(page.getByText('Healthy weight', { exact: true })).toBeVisible()
  await expect(page.getByText('53.5–72.2 kg')).toBeVisible()
  await page.reload()
  await expect(page.locator('time')).toHaveAttribute('datetime', /T\d\d:\d\d:\d\d.*Z$/)
  await page.getByRole('button', { name: 'Log weight' }).click()
  await log(page, '80')
  await expect(page.getByText('Overweight')).toBeVisible()
  await expect(page.locator('polyline[vector-effect]')).toBeVisible()
  await page.getByRole('slider').press('ArrowLeft')
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', /^68.5 kg/)
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByLabel('Age', { exact: true }).fill('18')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText(/Adult BMI categories/)).toBeVisible()
  await page.getByRole('button', { name: /Delete 80 kg/ }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.locator('time')).toHaveCount(1)
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await page.getByRole('button', { name: 'Delete all data' }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('Create your profile')).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull()
  expect(
    requests.every((url) => url.startsWith(new URL(page.url()).origin + '/my-weight-tracker/')),
  ).toBeTruthy()
})

test('validates profile, filters history and protects unreadable data', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Get started' }).click()
  await expect(page.getByText('Enter your name.')).toBeVisible()
  await expect(page.getByText('Choose an option.')).toBeVisible()
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          profile: { name: 'Taylor', age: 34, heightCm: 165, gender: 'Man' },
          entries: [0, 12, 40].map((days) => ({
            id: String(days),
            kg: 65 + days,
            at: Date.now() - days * 86400000,
          })),
        }),
      ),
    STORAGE_KEY,
  )
  await page.reload()
  const chart = page.getByRole('slider')
  await expect(chart).toHaveAttribute('aria-valuemax', '3')
  await page.getByText('30 days').click()
  await expect(chart).toHaveAttribute('aria-valuemax', '2')
  await page.getByText('7 days').click()
  await expect(chart).toHaveAttribute('aria-valuemax', '1')
  await page.evaluate((key) => localStorage.setItem(key, 'malformed'), STORAGE_KEY)
  await page.reload()
  await expect(page.getByText('Can’t open your data')).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toEqual('malformed')
})
