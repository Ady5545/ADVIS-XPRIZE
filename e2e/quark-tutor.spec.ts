import { test, expect } from '@playwright/test';

test('Quark tutors without grading and keeps an uploaded study note local until review', async ({page}) => {
  test.setTimeout(120_000);
  const sent: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && request.postData()?.includes('private study note')) sent.push(request.url());
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const panel = page.getByRole('region', { name: 'Quark commands' });
  const input = panel.getByRole('textbox', { name: 'Ask ADVIS' });
  const turn = async (text: string, expected: RegExp) => {
    await input.fill(text);
    await input.press('Enter');
    await expect(panel.locator('.workstation-quark-transcript p').last()).toContainText(expected);
  };
  const progress = () => page.evaluate(() => localStorage.getItem('advis-ncsc.lesson-progress.v1'));
  const before = await progress();
  await turn('quiz me on circuits', /10 Ω/);
  await turn('B', /Try again/);
  await turn('hint', /Divide voltage/);
  await turn('reveal the answer', /0.5 A/);
  expect(await progress()).toBe(before);
  const content = 'private study note. A simply supported beam has a span of 4 m and a point load of 500 N.';
  await panel.locator('input[type=file]').setInputFiles({ name: 'beam.txt', mimeType: 'text/plain', buffer: Buffer.from(content) });
  await expect(panel.getByText('beam.txt', {exact:true})).toBeVisible();
  await input.fill('make a study path');
  await input.press('Enter');
  await expect(page.locator('#study-text')).toHaveValue(content);
  await page.getByRole('button', {name: 'Find a visual'}).click();
  await expect(page.getByRole('button', {name: /Open visual:/}).first()).toBeVisible();
  expect(sent).toEqual([]);
});
