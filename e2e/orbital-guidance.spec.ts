import { test, expect } from '@playwright/test'
import { resolveGuidance } from '../src/orbit/guidance'

test('guidance ranks the task above its subject and declines uncertain requests', () => {
  const examples = {
    molecules: 'Explain benzene', engineering: 'How does a V12 engine work?',
    compare: 'Compare two engines', demonstration: 'Demonstrate piston movement',
    lessons: 'Teach me thermodynamics', 'physics-explainers': 'Explain forces on a beam',
    'flow-explainer': 'Explain fluid circulation', practice: 'Quiz me on chemistry',
    study: 'Visualize my study notes', 'cad-lab': 'Design a mechanical bracket',
    'innovation-lab': 'Help me develop an invention', 'pattern-studio': 'Design a clothing pattern',
    'electronics-bench': 'Build an Arduino circuit', 'robot-templates': 'Design a robotic arm',
  }
  for (const [moon, text] of Object.entries(examples)) expect(resolveGuidance(text)?.moon, text).toBe(moon)
  expect(resolveGuidance('Quiz me on benzene')).toEqual({ parent: 'learn', moon: 'practice' })
  expect(resolveGuidance('Explain robots and circuits')).toEqual({ parent: 'technology' })
  for (const text of ['What time is it?', 'Do not show benzene', 'Explain benzene and robotics circuits', 'Animate a logo', 'What is a laser beam?']) {
    expect(resolveGuidance(text)).toBeNull()
  }
})

test('a final wake-word question suggests Molecules and manual navigation clears it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    class Recognition {
      onstart?: () => void
      onresult?: (event: unknown) => void
      start() {
        this.onstart?.()
        window.addEventListener('test-command', () => this.onresult?.({
          resultIndex: 0, results: [{ 0: { transcript: 'Hey ADVIS explain benzene' }, isFinal: true }],
        }), { once: true })
      }
      stop() {}
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: Recognition })
  })
  await page.route('**/api/advis', route => route.fulfill({ json: { reply: 'Benzene is an aromatic compound.' } }))
  await page.goto('/?mode=workstation')
  await expect(page.locator('#advis-intro')).toBeHidden({ timeout: 35000 })
  await page.getByRole('button', { name: 'Turn on ADVIS wake word' }).click()
  await expect(page.locator('.core-feedback')).toHaveText('Wake word armed')
  await page.evaluate(() => window.dispatchEvent(new Event('test-command')))
  await expect(page.locator('[data-target="molecules"] .moon-preview')).toBeVisible()
  await page.locator('[data-target="learn"]').click()
  await expect(page.locator('[data-guided]')).toHaveCount(0)
  await expect(page.locator('[data-target="learn"]')).toHaveAttribute('aria-expanded', 'true')
})

for (const reduced of [false, true]) {
  test(`submitted question suggests a moon without taking focus (reduced ${reduced})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    if (reduced) await page.setViewportSize({ width: 390, height: 844 })
    await page.route('**/api/advis', route => route.fulfill({ json: { reply: 'Here is a short test response.' } }))
    await page.goto('/?mode=workstation')
    await expect(page.locator('#advis-intro')).toBeHidden({ timeout: 35000 })
    await expect(page.locator('.orb-target[data-loaded]')).toHaveCount(18)
    await expect(page.locator('html')).not.toHaveAttribute('data-dashboard-entrance', /.+/)
    await page.getByRole('button', { name: 'Open Quark' }).click();
    const input = page.getByLabel('Ask ADVIS', { exact: true })
    await input.fill('How does fluid circulation work?')
    await input.press('Enter')
    await expect(page.locator('[data-target="learn"]')).toHaveAttribute('data-guided', '')
    await expect(page.locator('.orb-guide path')).toHaveCount(reduced ? 0 : 2)
    const moon = page.locator('[data-target="flow-explainer"]')
    await expect(moon.locator('.moon-preview')).toBeVisible()
    await expect(moon).not.toBeFocused()
    if (!reduced) await page.keyboard.press('Escape')
    await expect(page.locator('[data-guided]')).toHaveCount(0, { timeout: reduced ? 7000 : 1000 })
    await expect(page.locator('.moon-preview')).toHaveCount(0)
  })
}
