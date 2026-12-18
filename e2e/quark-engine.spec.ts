import { test, expect } from '@playwright/test';

test.use({ viewport: {width: 900, height: 600}, deviceScaleFactor: 0.5, video: 'off' });
test('Quark inspects a V12 and separates RPM questions from controller changes', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const panel = page.getByRole('region', { name: 'Quark commands' });
  const send = async (input: string, reply: RegExp) => {
    const field = panel.getByRole('textbox', { name: 'Ask ADVIS' });
    await field.fill(input);
    await field.press('Enter');
    await expect(panel.locator('.workstation-quark-transcript p').last()).toContainText(reply);
  };
  await send('show me the V12 engine', /V12 Combustion Engine/);
  await send('select crankshaft', /crankshaft/i);
  await send('Set RPM to 3,000', /3000 RPM/);
  const rpm = page.locator('input[type=range][max="9000"]').first();
  await expect(rpm).toHaveValue('3000');
  await send('What does 6,000 RPM mean?', /100 revolutions per second/);
  await expect(rpm).toHaveValue('3000');
  await send('What does this part do?', /crankshaft/i);
  await send('walk me through the four-stroke cycle', /Intake stroke/);
  await send('next step', /Compression stroke/);
  await send('compare V8 and V12', /Catalog comparison/);
});
