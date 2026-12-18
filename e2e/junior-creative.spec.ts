import { expect, test, type Locator } from '@playwright/test';
import { CREATIVE_LESSONS, type CreativeScene } from '../src/junior/creative.mts';

const INTERACTIONS: Record<
  CreativeScene,
  { actions: string[]; expectedName: string }
> = {
  house: { actions: ['Place Triangle'], expectedName: 'House picture with triangle on top' },
  train: { actions: ['Place Circle'], expectedName: 'Train picture with circle wheels' },
  robot: { actions: ['Place Square'], expectedName: 'Robot picture with square eyes' },
  'mix-orange': { actions: ['Red', 'Yellow'], expectedName: 'Mixed Red and Yellow: Orange' },
  'mix-green': { actions: ['Blue', 'Yellow'], expectedName: 'Mixed Blue and Yellow: Green' },
  'mix-pink': { actions: ['Red', 'White'], expectedName: 'Mixed Red and White: Pink tint' },
  'stamp-ab': { actions: ['Stamp Leaf', 'Stamp Sun'], expectedName: 'Stamp strip: Sun, Leaf, Sun, Leaf, Sun' },
  'stamp-aab': { actions: ['Stamp Leaf'], expectedName: 'Stamp strip: Star, Star, Leaf, Star, Star, Leaf' },
  'stamp-abc': { actions: ['Stamp Wave', 'Stamp Star'], expectedName: 'Stamp strip: Sun, Wave, Star, Sun, Wave, Star' },
  'sym-wing': {
    actions: ['Top far', 'Mid near', 'Bot far'],
    expectedName: 'Butterfly wing mirror grid with 3 tiles on the right',
  },
  'sym-kite': { actions: ['Point right', 'Square block'], expectedName: 'Reflected triangle pointing right' },
  'sym-lake': {
    actions: ['Peak: Down', 'Sun: Deep below'],
    expectedName: 'Water reflection: peak down, sun deep',
  },
  'rot-pinwheel': {
    actions: ['Add blade', 'Add blade', 'Add blade'],
    expectedName: 'Pinwheel with 4 blades around the center',
  },
  'rot-flower': { actions: ['6 petals'], expectedName: 'Flower mandala with 6 evenly spaced petals' },
  'rot-stagger': {
    actions: ['Half step'],
    expectedName: '8-petal mandala with inner diamonds tucked between petals',
  },
};

const INITIAL_CLASSROOM_NAMES: Record<CreativeScene, string> = {
  house: 'House picture with empty guide on top',
  train: 'Train picture with empty guide wheels',
  robot: 'Robot picture with empty guide eyes',
  'mix-orange': 'Empty mixing bowl ready for paint',
  'mix-green': 'Empty mixing bowl ready for paint',
  'mix-pink': 'Empty mixing bowl ready for paint',
  'stamp-ab': 'Stamp strip: Sun, Leaf, Sun, empty, empty',
  'stamp-aab': 'Stamp strip: Star, Star, Leaf, Star, Star, empty',
  'stamp-abc': 'Stamp strip: Sun, Wave, Star, Sun, empty, empty',
  'sym-wing': 'Butterfly wing mirror grid with 0 tiles on the right',
  'sym-kite': 'Mirror shape puzzle waiting for the reflected right half',
  'sym-lake': 'Water reflection: peak empty, sun empty',
  'rot-pinwheel': 'Pinwheel with 1 blade around the center',
  'rot-flower': 'Flower mandala with 2 evenly spaced petals',
  'rot-stagger': '8-petal mandala with inner diamonds lined up on petals',
};

async function expectTouchTarget(button: Locator) {
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  expect(box!.width).toBeGreaterThanOrEqual(48);
}

test.describe('Creative World solo interactive lessons', () => {
  test.use({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' });

  for (const lesson of CREATIVE_LESSONS) {
    test(`Class ${lesson.grade} builds and finishes ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });

      await button('Creative World').click();
      await button(`Class ${lesson.grade}`).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const board = page.locator('.jr-creative');
      for (const [stepIndex, step] of lesson.steps.entries()) {
        if (step.visual.kind !== 'creative') throw new Error('Expected creative visual');
        const spec = INTERACTIONS[step.visual.scene];

        await expect(board.getByRole('img')).not.toHaveAccessibleName(spec.expectedName);
        const firstControl = board.locator('button').first();
        await expectTouchTarget(firstControl);

        // Verify keyboard interaction works on the first action.
        await board.getByRole('button', { name: spec.actions[0], exact: true }).press('Enter');
        for (const action of spec.actions.slice(1)) {
          await board.getByRole('button', { name: action, exact: true }).click();
        }

        await expect(board.getByRole('img')).toHaveAccessibleName(spec.expectedName);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

        if (stepIndex === 0) {
          expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
        }

        await page
          .getByRole('group', { name: 'Answer choices' })
          .getByRole('button', { name: step.choices[step.correct], exact: true })
          .click();
        await expect(board.locator('.jr-creative-controls')).toHaveCount(0);
        await page.getByRole('button', { name: step.stage === 'Try on your own' ? 'Finish activity' : /Next step/ }).click();
      }

      await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
      await expect(page.getByText(lesson.transfer)).toBeVisible();
    });
  }
});

test.describe('Creative World 1280x720 classroom projection', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  for (const lesson of CREATIVE_LESSONS) {
    test(`Class ${lesson.grade} hides controls and solution until reveal in ${lesson.title}`, async ({ page }) => {
      await page.goto('/?junior=1');
      await page.getByRole('button', { name: 'Classroom', exact: true }).click();
      await page.getByRole('button', { name: 'Creative World', exact: true }).click();
      await page.getByRole('button', { name: new RegExp(lesson.title) }).click();

      const view = page.getByRole('article', { name: 'Classroom projection' });
      const board = view.locator('.jr-creative');

      for (const step of lesson.steps) {
        if (step.visual.kind !== 'creative') throw new Error('Expected creative visual');
        const scene = step.visual.scene;

        await expect(board.locator('button, output')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(INITIAL_CLASSROOM_NAMES[scene]);

        const prompt = view.getByRole('heading', { level: 1 });
        const choices = view.getByRole('group', { name: 'Answer choices' });
        const reveal = view.getByRole('button', { name: 'Reveal answer' });
        await expect(prompt).toBeInViewport({ ratio: 1 });
        await expect(choices).toBeInViewport({ ratio: 1 });
        await expect(reveal).toBeInViewport({ ratio: 1 });

        await reveal.click();
        await expect(board.locator('button')).toHaveCount(0);
        await expect(board.getByRole('img')).toHaveAccessibleName(INTERACTIONS[scene].expectedName);

        const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });
        const next = view.getByRole('button', { name: /Next step|Finish activity/ });
        await expect(feedback).toBeInViewport({ ratio: 1 });
        await expect(next).toBeInViewport({ ratio: 1 });
        await next.click();
      }

      await expect(page.getByRole('heading', { name: 'Independent classroom check' })).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
    });
  }
});
