import { test, expect, type Page } from '@playwright/test';

const HISTORY_KEY = 'advis.electronics.robot-pin-history.v1';

test.use({ actionTimeout: 15_000 });

async function openWorkspace(page: Page, name: 'Electronics Bench' | 'Robot Templates') {
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name, exact: true }).click();
  const dialog = page.getByRole('dialog', { name: name === 'Electronics Bench' ? 'Electronics bench' : 'Robot templates', exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/?mode=workstation');
});

test('bench traces copper connectivity through wiring and undo', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const bench = await openWorkspace(page, 'Electronics Bench');
  await expect(bench.getByRole('heading', { name: 'Start an experiment' })).toBeVisible();
  await bench.getByRole('button', { name: 'Trace connected holes', exact: true }).click();
  await expect(bench.locator('[data-traced-hole]')).toHaveCount(5);
  await expect(bench.locator('[data-traced-hole="f1"]')).toHaveCount(0);

  await bench.getByRole('button', { name: 'Wire', exact: true }).click();
  await bench.locator('[data-hole="a1"]').click();
  await bench.locator('[data-hole="f2"]').click();
  await expect(bench.locator('[data-traced-hole]')).toHaveCount(10);
  await expect(bench.locator('[data-traced-hole="j2"]')).toHaveCount(1);
  await bench.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(bench.locator('[data-traced-hole]')).toHaveCount(5);
  await expect(bench.locator('[data-traced-hole="a1"]')).toHaveCount(0);

  await bench.getByRole('button', { name: 'Example: Series resistors', exact: true }).click();
  await bench.getByRole('button', { name: 'Inspect', exact: true }).click();
  await bench.locator('[data-hole="a3"]').click();
  await expect(bench.locator('[data-traced-hole]')).toHaveCount(35);
  await expect(bench.locator('[data-traced-hole="a9"]')).toHaveCount(0);
  await expect(bench.getByLabel('Connected terminals').getByRole('button', { name: /V1/ })).toBeVisible();
  await expect(bench.getByLabel('Connected terminals').getByRole('button', { name: /R1/ })).toBeVisible();
  await expect(bench.getByText('Current: 3 mA', { exact: true })).toHaveCount(3);
  await page.screenshot({ path: info.outputPath('audit-electronics-connectivity.png'), timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('only explicitly sent valid signals reach robots and failed sends preserve them', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const bench = await openWorkspace(page, 'Electronics Bench');
  await bench.getByText('Program the pins and trace signals', { exact: true }).click();
  const code = bench.getByRole('textbox', { name: 'Program', exact: true });
  const wiring = bench.getByRole('textbox', { name: 'Pin wiring: pin, hole, ground hole (use empty holes)', exact: true });
  const send = bench.getByRole('button', { name: 'Send signals to Robot Templates', exact: true });

  await code.fill('invalid');
  await expect(bench.getByRole('button', { name: 'Run program', exact: true })).toBeDisabled();
  await expect(bench.getByRole('button', { name: 'Step 100 ms', exact: true })).toBeDisabled();
  await expect(send).toBeDisabled();
  await expect(bench.getByText('t = 0.0 s (limit 0.0 s)', { exact: true })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBeNull();

  await code.fill('HIGH D5\nHIGH D6\nWAIT 500\nLOW D6\nWAIT 500');
  await wiring.fill('D5 a1 a20\nD6 f1 f20');
  await expect(send).toBeEnabled();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBeNull();
  await send.click();
  await expect(bench.getByText('Sent 10.0 s to Robot Templates.', { exact: true })).toBeVisible();
  const saved = await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY);
  expect(saved).not.toBeNull();
  expect(JSON.parse(saved!).connectedPins).toEqual(['D5', 'D6']);

  // Edits invalidate the draft, not the last successful send.
  await code.fill('invalid');
  await expect(send).toBeDisabled();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBe(saved);

  // This circuit solves at t=0 (LOW), but its later HIGH drives an LED without a resistor.
  await code.fill('WAIT 100\nHIGH D5\nWAIT 100');
  await wiring.fill('D5 a1 a20');
  await bench.getByRole('button', { name: 'LED', exact: true }).click();
  await bench.locator('[data-hole="b1"]').click();
  await bench.locator('[data-hole="b20"]').click();
  await expect(send).toBeEnabled();
  await send.click();
  await expect(bench.getByRole('alert').filter({ hasText: 'Not sent: At 0.10 s:' })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBe(saved);

  await bench.getByRole('button', { name: 'Close', exact: true }).click();
  const robots = await openWorkspace(page, 'Robot Templates');
  await robots.getByRole('checkbox', { name: 'Drive from the latest Electronics Bench pin program' }).check();
  await expect(robots.getByText('D5 left motor: HIGH', { exact: true })).toBeVisible();
  await expect(robots.getByText('D6 right motor: HIGH', { exact: true })).toBeVisible();
  await robots.getByRole('button', { name: 'Step 0.5 s', exact: true }).click();
  await expect(robots.getByText('D6 right motor: LOW', { exact: true })).toBeVisible();
  await robots.getByRole('slider', { name: 'Playback position', exact: true }).press('End');
  await expect(robots.getByText('t = 10.0 s (limit 10 s)', { exact: true })).toBeVisible();
  await expect(robots.getByRole('button', { name: 'Step 0.5 s', exact: true })).toBeDisabled();
  await robots.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(robots.getByText('t = 0.0 s (limit 10 s)', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('robot errors remain unknown and manual arm exploration pauses signal playback', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const robots = await openWorkspace(page, 'Robot Templates');
  await robots.getByRole('textbox', { name: 'Arduino sketch (subset)', exact: true }).fill('invalid');
  await expect(robots.getByRole('button', { name: 'Run', exact: true })).toBeDisabled();
  await expect(robots.getByRole('button', { name: 'Step 0.5 s', exact: true })).toBeDisabled();
  await expect(robots.getByText('D5 left motor: unavailable', { exact: true })).toBeVisible();
  await expect(robots.getByText('D6 right motor: unavailable', { exact: true })).toBeVisible();

  await robots.getByRole('button', { name: 'Two-joint arm', exact: true }).click();
  const manual = robots.getByRole('checkbox', { name: 'Explore joints manually', exact: true });
  await manual.check();
  await expect(robots.getByRole('button', { name: 'Run', exact: true })).toBeDisabled();
  await expect(robots.getByRole('slider', { name: 'Playback position', exact: true })).toBeDisabled();
  await expect(robots.getByRole('textbox', { name: 'Arduino sketch (subset)', exact: true })).toBeDisabled();
  await robots.getByRole('slider', { name: 'shoulder angle', exact: true }).press('End');
  await robots.getByRole('slider', { name: 'elbow angle', exact: true }).press('Home');
  await expect(robots.getByRole('slider', { name: 'shoulder angle', exact: true })).toHaveAttribute('aria-valuetext', '80 degrees');
  await expect(robots.getByRole('slider', { name: 'elbow angle', exact: true })).toHaveAttribute('aria-valuetext', '0 degrees');
  await expect(robots.getByText('D9 shoulder raise (else lowers): manual pose', { exact: true })).toBeVisible();
  await robots.getByRole('button', { name: 'Reset camera', exact: true }).click();
  await page.screenshot({ path: info.outputPath('audit-robot-manual-arm.png'), timeout: 30_000 });

  await manual.uncheck();
  await expect(robots.getByRole('button', { name: 'Run', exact: true })).toBeEnabled();
  await expect(robots.getByRole('slider', { name: 'shoulder angle', exact: true })).toBeDisabled();
  await robots.getByRole('slider', { name: 'Playback position', exact: true }).press('End');
  await expect(robots.getByText('t = 60.0 s (limit 60 s)', { exact: true })).toBeVisible();
  await expect(robots.getByRole('button', { name: 'Step 0.5 s', exact: true })).toBeDisabled();
  await robots.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(robots.getByText('t = 0.0 s (limit 60 s)', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the current trace ends at the interpreter limit instead of extending held readings', async ({ page }) => {
  const bench = await openWorkspace(page, 'Electronics Bench');
  await bench.getByRole('button', { name: 'Resistor', exact: true }).click();
  await bench.locator('[data-hole="b1"]').click();
  await bench.locator('[data-hole="b20"]').click();
  await bench.getByRole('spinbutton', { name: 'R1 Resistance (Ω)', exact: true }).fill('1000');
  await bench.getByText('Program the pins and trace signals', { exact: true }).click();
  // The operation budget is exhausted after the first delay, so only 1 s is known.
  await bench.getByRole('textbox', { name: 'Program', exact: true }).fill(
    'void setup(){pinMode(13,OUTPUT);} void loop(){digitalWrite(13,HIGH);delay(1000);for(int i=0;i<100000;i++){int x=i*2;}digitalWrite(13,LOW);delay(1000);}',
  );
  const trace = bench.getByRole('img', { name: 'Current of ARDUINO_D13 over 1 seconds, peak 5 mA', exact: true });
  await expect(trace).toBeVisible();
  await expect(bench.getByText('t = 0.0 s (limit 1.0 s)', { exact: true })).toBeVisible();
  const step = bench.getByRole('button', { name: 'Step 100 ms', exact: true });
  for (let index = 0; index < 10; index++) await step.click();
  await expect(bench.getByText('t = 1.0 s (limit 1.0 s)', { exact: true })).toBeVisible();
  await expect(step).toBeDisabled();
  await expect(trace.locator('line').last()).toHaveAttribute('x1', '400');
  await expect(bench.getByText(/^First 1 s of the program;/)).toBeVisible();
});


test('3D bench and two-probe instruments share the existing circuit',async({page},info)=>{
  const bench=await openWorkspace(page,'Electronics Bench');
  await bench.getByRole('button',{name:'Example: Series resistors',exact:true}).click();
  await expect(bench.getByLabel('Measured voltage')).toHaveText('9 V');
  await bench.getByLabel('Red probe',{exact:true}).selectOption('a3');
  await bench.getByLabel('Black probe',{exact:true}).selectOption('a9');
  await expect(bench.getByLabel('Measured voltage')).toHaveText('3 V');
  await bench.getByRole('button',{name:'3D bench',exact:true}).click();
  await expect(bench.getByRole('region',{name:'Interactive 3D breadboard'})).toBeVisible();
  await bench.getByRole('button',{name:'Top view',exact:true}).click();
  await expect(bench.getByRole('button',{name:'Top view',exact:true})).toHaveAttribute('aria-pressed','true');
  const region=bench.getByRole('region',{name:'Interactive 3D breadboard'});
  const canvas=region.locator('canvas');
  await expect(canvas).toBeVisible();
  // Top view projects the logical hole grid in the same coordinate system.
  // Verify actual canvas picking, not merely the presence of a 3D toggle.
  const box=await canvas.boundingBox();
  expect(box).not.toBeNull();
  if(!box)throw new Error('Missing 3D canvas bounds');
  const fit=Math.max(1,box.height/box.width);
  const scale=box.height/(2*Math.tan(42*Math.PI/360)*(54*fit-.24));
  const x=box.x+box.width/2+(40+24-760/2)/24*scale;
  const y=box.y+box.height/2+(82-404/2)/24*scale;
  await canvas.click({position:{x:x-box.x,y:y-box.y}});
  await expect(bench.getByRole('heading',{name:'Hole probe: a2',exact:true})).toBeVisible();
  for(const [width,height] of [[1440,900],[1366,768],[1280,720],[390,844],[375,667]]){
    await page.setViewportSize({width,height});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await region.scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath('audit-electronics-3d-'+width+'.png'),timeout:30000});
  }
  await page.setViewportSize({width:1366,height:900});
  await bench.getByRole('button',{name:'2D wiring',exact:true}).click();
  await expect(bench.locator('[data-hole="a3"]')).toBeVisible();
  await expect(bench.getByLabel('Measured voltage')).toHaveText('3 V');
  await bench.getByLabel('Black probe',{exact:true}).selectOption('f1');
  await expect(bench.getByLabel('Measured voltage')).toHaveText('—');
});
