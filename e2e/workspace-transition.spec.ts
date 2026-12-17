import { test, expect } from '@playwright/test'
import { homeWorkspace } from './navigation'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { WorkspaceMotif } from '../src/orbit/WorkspaceMotif'

test('every tool moon unfolds a distinct three-layer diagram', async ({ page }) => {
  await page.goto('/?mode=workstation')
  const moons = homeWorkspace(page).locator('.orb-moon')
  await expect(moons).toHaveCount(14, { timeout: 45_000 })
  const ids = await moons.evaluateAll(nodes => nodes.map(n => n.getAttribute('data-target')!))
  const diagrams = ids.map(id => renderToStaticMarkup(createElement(WorkspaceMotif, { id })))
  expect(new Set(diagrams).size).toBe(ids.length)
  for (const diagram of diagrams) {
    expect(diagram).not.toMatch(/NaN|Infinity|undefined/)
    expect(diagram.match(/<g>/g)?.length).toBeGreaterThanOrEqual(3)
  }
})

for (const reduced of [false, true]) {
  test(`moon handoff preserves focus and respects reduced motion (${reduced})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await page.goto('/?mode=workstation')
    const home = homeWorkspace(page)
    await expect(home.locator('.orb-target[data-loaded]')).toHaveCount(18, { timeout: 45_000 })
    const moon = home.getByRole('button', {name: 'Molecules', exact: true})
    const events = await page.evaluateHandle(() => {
      const log: string[] = []
      new MutationObserver(records => {
        for (const record of records) for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement) || !node.matches('.workspace-flight')) continue
          const portrait = node.querySelector('canvas')
          const layers = node.querySelectorAll('svg > g > g').length
          log.push([node.dataset.moon, node.dataset.direction, !!portrait, layers, getComputedStyle(node).pointerEvents].join('/'))
        }
      }).observe(document.body, {childList: true})
      return log
    })
    if (!reduced) {
      await home.getByRole('button', {name: 'Pause orbits'}).click()
      await home.getByRole('button', {name: 'Explore', exact: true}).click()
      await expect(moon).not.toHaveAttribute('data-entering', '')
    }
    await moon.press('Enter')
    await expect(page.getByRole('dialog', {name: /molecular library/i})).toBeVisible()
    await page.getByRole('button', { name: 'Close module', exact: true }).click()
    await expect(moon).toBeFocused()
    await expect(page.locator('.workspace-flight')).toHaveCount(0)
    expect(await events.jsonValue()).toEqual(reduced ? [] : [
      'molecules/open/true/3/none', 'molecules/return/true/3/none',
    ])
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(home.locator('.orb-target:not([data-entering])')).toHaveCount(18)
      await expect(home.getByRole('button', {name:'Explore', exact:true})).toBeFocused()
    }
  })
}
