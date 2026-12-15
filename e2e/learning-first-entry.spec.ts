import { expect, test } from '@playwright/test'
import { entryHref, resolveEntryMode } from '../src/entry/modes'

test('the desktop entry resolver preserves Junior, the welcome default and both production base paths', () => {
  expect(resolveEntryMode('')).toBe('welcome')
  expect(resolveEntryMode('?mode=invalid')).toBe('workstation')
  expect(resolveEntryMode('?mode=workstation')).toBe('workstation')
  expect(resolveEntryMode('?junior=0')).toBe('workstation')
  expect(resolveEntryMode('?mode=home')).toBe('home')
  expect(resolveEntryMode('?mode=learn')).toBe('learn')
  expect(resolveEntryMode('?mode=learn&junior=1')).toBe('junior')
  expect(resolveEntryMode('?mode=home&junior=0&junior=1')).toBe('home')
  for (const base of ['/', '/ADVIS-NCSC/']) {
    const from = new URL(`https://example.test${base}?marker=keep&mode=home#bookmark`)
    expect(entryHref(from, 'learn')).toBe(`https://example.test${base}?marker=keep&mode=learn#bookmark`)
    expect(entryHref(from, 'workstation')).toBe(`https://example.test${base}?marker=keep&mode=workstation#bookmark`)
    const junior = new URL(entryHref(from, 'junior'))
    expect(junior.searchParams.get('mode')).toBeNull()
    expect(junior.searchParams.get('junior')).toBe('1')
    expect(junior.pathname).toBe(base)
    expect(junior.hash).toBe('#bookmark')
  }
})

test('desktop Home goes to curated Learn without loading legacy surfaces', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const resources: string[] = []
  page.on('request', request => resources.push(new URL(request.url()).pathname))
  await page.goto('/?mode=home&marker=keep#bookmark')
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'home')
  await page.getByRole('link', { name: 'Start learning', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'learn')
  expect(new URL(page.url()).searchParams.get('mode')).toBe('learn')
  expect(new URL(page.url()).searchParams.get('marker')).toBe('keep')
  expect(new URL(page.url()).hash).toBe('#bookmark')
  expect(resources.filter(path => /(?:\/api\/|advis-learning-sw|trackingprovider|adultappentry|juniorapp|mediapipe|occt|tesseract|\/models\/|\/three\/|vendor-three)/i.test(path))).toEqual([])
  await page.goBack()
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'home')
})

test('desktop explicit Workstation and Junior modes still mount', async ({ page }) => {
  await page.goto('/?mode=workstation')
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'workstation')
  await page.goto('/?mode=learn&junior=1')
  await expect(page.locator('html')).toHaveAttribute('data-advis-entry', 'junior')
  await expect(page.getByTestId('junior-root')).toBeVisible()
})
