import { test, expect } from '@playwright/test';
import { cadGuide, inspectCad } from '../src/cad/cadGuide';

const parts = [
  { id: 'left', name: 'Left wheel', vertices: 32, triangles: 52 },
  { id: 'right', name: 'Right wheel' },
];
const ctx = {
  parts, selected: parts[0], bounds: (id: string) => id === 'left' ? [3, 4, 5] : [6, 7, 8],
  units: 'source units (unverified)', source: 'vehicle.obj',
};

test('CAD guidance separates source bounds from viewer measurements', () => {
  expect(cadGuide('How do I import a STEP file?', null, 'home')).toContain('tessellation');
  expect(cadGuide('How do I import a PDF?', null, 'home')).toBeNull();
  const explanation = inspectCad('What does this part do?', ctx);
  expect(explanation?.reply).toMatch(/Left wheel.*3 × 4 × 5.*unverified.*32.*52.*cannot verify.*vehicle.obj/);
  expect(explanation?.selection).toBeUndefined();
  expect(inspectCad('compare this part with right wheel', ctx)?.reply).toMatch(/3 × 4 × 5.*6 × 7 × 8/);
  expect(inspectCad('measure angle', ctx)?.measure).toBe('angle');
  expect(inspectCad('measure distance', ctx)?.measure).toBe('distance');
  expect(inspectCad('last measurement', ctx)?.reply).toContain('No measurement');
  expect(inspectCad('last measurement', { ...ctx, last: { kind: 'distance', value: 7, units: 'viewer units' } })?.reply).toContain('7.000 viewer units');
});

test('CAD controls require a unique part and preserve state on questions', () => {
  expect(inspectCad('select wheel', ctx)?.choices).toHaveLength(2);
  expect(inspectCad('isolate rear right wheel', ctx)?.selection).toBeUndefined();
  expect(inspectCad('isolate axle', ctx)?.selection).toBeUndefined();
  expect(inspectCad('please isolate the right wheel', ctx)).toMatchObject({ selection: 'right', isolate: true });
  expect(inspectCad('how do I isolate the right wheel?', ctx)?.selection).toBeUndefined();
  expect(inspectCad('what happens if I isolate this part?', ctx)?.selection).toBeUndefined();
  expect(inspectCad('show all parts', ctx)?.restore).toBe(true);
  expect(inspectCad('what is this part?', { ...ctx, selected: null })?.reply).toContain('Select a component');
});

test('CAD viewer receives Quark commands and reports the live selection', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?mode=workstation');
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name: /CAD Reference Lab/i }).click();
  const lab = page.locator('[data-cad-workspace="true"]');
  await lab.locator('input[type="file"]').first().setInputFiles({
    name: 'two.obj', mimeType: 'text/plain',
    buffer: Buffer.from('o Left Wheel\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\no Right Wheel\nv 3 0 0\nv 4 0 0\nv 3 1 0\nf 4 5 6\n'),
  });
  await expect(lab.getByText('MODEL LOADED', { exact: true })).toBeVisible();
  const send = (query: string) => page.evaluate(text => {
    const detail: { query: string; reply?: string } = { query: text };
    window.dispatchEvent(new CustomEvent('advis:cad-component-query', { detail }));
    return detail.reply;
  }, query);
  await expect.poll(() => send('select wheel')).toMatch(/Which part/);
  expect(await send('isolate right wheel')).toMatch(/Isolating Right Wheel/i);
  await expect.poll(() => send('what is this part?')).toMatch(/Right Wheel.*unverified.*two.obj/i);
  expect(await send('measure distance')).toMatch(/two surface points/);
  await expect(lab.getByText(/Select two points on the model/)).toBeVisible();
  expect(await send('stop measuring')).toMatch(/Leaving/);
  await expect(lab.getByText(/Select two points on the model/)).toHaveCount(0);
});
