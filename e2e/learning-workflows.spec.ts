import { test, expect, type Page } from '@playwright/test';
import { trackCanvasDraws, drawsAcrossFrames } from './rendering';

const lessonStorage = 'advis-ncsc.lesson-progress.v1';

async function openWorkspace(page: Page, name: string) {
  await page.getByRole('navigation', { name: 'Workspace navigation' }).getByRole('button', { name, exact: true }).click();
}

test('guided selection requires a learner action and the inspection coach preserves the step', async ({ page }) => {
  // Two V8 inspection sessions can take several minutes in software WebGL.
  test.setTimeout(600_000);
  await page.setViewportSize({ width: 1120, height: 720 });
  await trackCanvasDraws(page);
  const scene = page.locator('canvas[data-engine^="three.js"]');
  await page.goto('/?mode=workstation');
  await openWorkspace(page, 'Practice Index');
  await page.getByRole('dialog', { name: 'Practice index', exact: true }).getByRole('button', { name: /^Inside a Cross-Plane V8/ }).click();
  const lesson = page.getByRole('dialog', { name: 'Guided learning lesson', exact: true });
  await lesson.getByRole('button', { name: 'Mark step complete', exact: true }).click();
  await lesson.getByRole('button', { name: 'Next step', exact: true }).click();
  await expect(lesson.getByRole('heading', { name: 'Find the engine block', exact: true })).toBeVisible();
  await expect.poll(() => drawsAcrossFrames(scene)).toBe(0);
  await expect(lesson.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled();
  await lesson.getByRole('button', { name: 'Inspect model', exact: true }).click();
  const coach = page.getByRole('complementary', { name: 'Lesson model inspection' });
  await expect(coach).toBeVisible();
  await expect.poll(() => drawsAcrossFrames(scene), {timeout: 45_000}).toBeGreaterThan(0);
  await expect(lesson).toHaveCount(0);
  await coach.getByRole('button', { name: 'Return to lesson', exact: true }).click();
  await expect(lesson.getByRole('heading', { name: 'Find the engine block', exact: true })).toBeVisible();
  await expect(lesson.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled();
  await lesson.getByRole('button', { name: 'Inspect model', exact: true }).click();
  await page.getByRole('button', { name: 'Open CAD Workstation', exact: true }).click();
  await page.getByRole('button', { name: 'Parts', exact: true }).click();
  await page.getByRole('button', { name: /^Deep-Skirt V8 Engine Block/ }).click();
  await expect(coach.getByRole('status')).toHaveText('Correct component selected');
  await page.getByRole('button', { name: 'Exit engineering study', exact: true }).click();
  await coach.getByRole('button', { name: 'Return to lesson', exact: true }).click();
  await expect(lesson.getByRole('button', { name: 'Next step', exact: true })).toBeEnabled();
  await lesson.getByRole('button', { name: 'Next step', exact: true }).click();
  await expect(lesson.getByRole('heading', { name: 'Disassemble the engine', exact: true })).toBeVisible();
});

test('filtered recall scores once, retries only missed questions and leaves lesson completion unchanged', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/?mode=workstation');
  await openWorkspace(page, 'Practice Index');
  const dialog = page.getByRole('dialog', { name: 'Practice index', exact: true });
  await dialog.getByRole('searchbox', { name: 'Search topics', exact: true }).fill('A Load Crossing a Beam');
  const before = await page.evaluate((key) => localStorage.getItem(key), lessonStorage);
  await dialog.getByRole('button', { name: 'Practise remaining questions (2)', exact: true }).click();
  const round = dialog.getByRole('region', { name: 'Recall practice', exact: true });
  await expect(round.getByRole('button', { name: 'Check response', exact: true })).toBeDisabled();
  await expect(round.getByRole('status')).toHaveCount(0);
  await round.getByRole('radio', { name: '250 N', exact: true }).check();
  await round.getByRole('button', { name: 'Check response', exact: true }).click();
  await expect(round.getByRole('status')).toContainText('Review this one.');
  await expect(round.getByRole('radio', { name: '750 N', exact: true })).toBeDisabled();
  await round.getByRole('button', { name: 'Next question', exact: true }).click();
  await round.getByRole('radio', { name: 'At midspan', exact: true }).check();
  await round.getByRole('button', { name: 'Check response', exact: true }).click();
  await round.getByRole('button', { name: 'See results', exact: true }).click();
  await expect(round.getByRole('status')).toHaveText('1 of 2 correct this round');
  await round.getByRole('button', { name: 'Retry missed questions (1)', exact: true }).click();
  await expect(round).toContainText('Question 1 of 1');
  await expect(round.getByRole('radio', { name: '250 N', exact: true })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), lessonStorage)).toBe(before);
  await dialog.getByRole('searchbox', { name: 'Search topics', exact: true }).fill('Hydrogen');
  await expect(round).toHaveCount(0);
});

test('study values can be reviewed and invalid values cannot open a visual', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?mode=workstation');
  await openWorkspace(page, 'Study to Visual');
  const study = page.getByRole('dialog', { name: 'Study material to visual', exact: true });
  await study.getByRole('textbox', { name: 'Or paste your text', exact: true }).fill('Simply supported beam. Beam 1 has a span of 6 m. Beam 2 has a span of 9 m. Point load 500 N.');
  await study.getByRole('button', { name: 'Find a visual', exact: true }).click();
  const results = study.getByRole('region', { name: 'Results', exact: true });
  await expect(results).toContainText('The text gives different values.');
  const span = results.getByRole('spinbutton', { name: 'Span L in m', exact: true });
  const open = results.getByRole('button', { name: /^Open visual:/ });
  await expect(span).toHaveValue('8');
  await span.fill('');
  await expect(open).toBeDisabled();
  await span.fill('101');
  await expect(open).toBeDisabled();
  await span.fill('9');
  await expect(open).toBeEnabled();
  await expect(results).toContainText('Beam 1 has a span of 6 m.');
  await expect(results).toContainText('Beam 2 has a span of 9 m.');
  await open.click();
  const physics = page.getByRole('dialog', { name: 'Physics explainers', exact: true });
  await expect(physics.getByRole('spinbutton', { name: 'Span L (m)', exact: true })).toHaveValue('9');
  await expect(physics.getByRole('spinbutton', { name: 'Point load P (N)', exact: true })).toHaveValue('500');
  expect(errors).toEqual([]);
});

test('study sequences use explicit arrows, preserve source and clear when the source changes', async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.goto('/?mode=workstation');
  await openWorkspace(page, 'Study to Visual');
  const study = page.getByRole('dialog', { name: 'Study material to visual', exact: true });
  const text = study.getByRole('textbox', { name: 'Or paste your text', exact: true });
  await text.fill('Sensor → Controller → Motor');
  await study.getByRole('button', { name: 'Find a visual', exact: true }).click();
  const diagram = study.getByRole('article', { name: 'Sequence from your notes' });
  await diagram.getByRole('textbox', { name: 'Label for step 1', exact: true }).fill('Temperature sensor');
  await diagram.getByRole('button', { name: 'Move later', exact: true }).click();
  await expect(diagram.getByRole('list', { name: 'Sequence steps' }).getByRole('button').nth(1)).toHaveText('Temperature sensor');
  await expect(diagram.getByRole('blockquote')).toHaveText('Sensor → Controller → Motor');
  await diagram.getByRole('button', { name: 'Reset to source', exact: true }).click();
  await expect(diagram.getByRole('list', { name: 'Sequence steps' }).getByRole('button').first()).toHaveText('Sensor');
  await page.screenshot({ path: info.outputPath('audit-study-sequence.png') });
  await text.fill('The sensor controls a motor.');
  await expect(diagram).toHaveCount(0);
  await study.getByRole('button', { name: 'Find a visual', exact: true }).click();
  await expect(diagram).toHaveCount(0);
});
