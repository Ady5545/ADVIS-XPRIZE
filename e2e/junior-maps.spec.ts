import {answer} from './junior-answer';
import { expect, test, type Locator } from '@playwright/test';
import { MAP_LESSONS, type MapVisual } from '../src/junior/maps.mts';

type MapCase = {
  readonly id: string;
  readonly grade: `Class ${1 | 2 | 3 | 4 | 5}`;
  readonly title: string;
  readonly step1: {
    readonly controls: readonly string[];
    readonly status: RegExp;
    readonly callout: string;
  };
  readonly step2: {
    readonly controls: readonly string[];
    readonly status: RegExp;
    readonly wrongChoice: number;
    readonly wrongHint: RegExp;
    readonly hintMatch: RegExp;
    readonly correctChoice: number;
    readonly callout: string;
  };
  readonly step3: {
    readonly controls: readonly string[];
    readonly status: RegExp;
    readonly correctChoice: number;
    readonly callout: string;
  };
  readonly transfer: RegExp;
};

const MAP_CASES: readonly MapCase[] = [
  {
    id: 'maps-1',
    grade: 'Class 1',
    title: 'Town Map Symbols',
    step1: {
      controls: ['River symbol'],
      status: /blue wavy symbol in the Map Key/,
      callout: 'Blueberry River',
    },
    step2: {
      controls: ['Park'],
      status: /Spotlighted the Park along Main St/,
      wrongChoice: 0,
      wrongHint: /left of the Park/,
      hintMatch: /halfway between them/,
      correctChoice: 1,
      callout: 'Between: Bakery',
    },
    step3: {
      controls: ['Stone Bridge'],
      status: /Stone Bridge just south of the Park/,
      correctChoice: 0,
      callout: 'Across bridge: Post Office',
    },
    transfer: /desk or bedroom corner/,
  },
  {
    id: 'maps-2',
    grade: 'Class 2',
    title: 'Compass & Directions',
    step1: {
      controls: ['North ↑'],
      status: /Compass ray shines North/,
      callout: 'North ↑ to Fire Station',
    },
    step2: {
      controls: ['East →'],
      status: /Compass ray points East along River Rd/,
      wrongChoice: 0,
      wrongHint: /left \(West\) side of town/,
      hintMatch: /East compass button/,
      correctChoice: 1,
      callout: 'East → Market',
    },
    step3: {
      controls: ['West ←'],
      status: /West along Main St/,
      correctChoice: 1,
      callout: '2W, 1N → Fire Station',
    },
    transfer: /wall faces North/,
  },
  {
    id: 'maps-3',
    grade: 'Class 3',
    title: 'Map Grid Coordinates',
    step1: {
      controls: ['Col D', 'Row 1'],
      status: /Grid square D1: Column D meets Row 1/,
      callout: 'Library: D1',
    },
    step2: {
      controls: ['Col C', 'Row 2'],
      status: /Grid square C2: Column C meets Row 2/,
      wrongChoice: 2,
      wrongHint: /column D, row 2/,
      hintMatch: /Col C and Row 2/,
      correctChoice: 0,
      callout: 'C2: Bakery',
    },
    step3: {
      controls: ['Col C', 'Row 4'],
      status: /Grid square C4: Column C meets Row 4/,
      correctChoice: 2,
      callout: 'A2 + 2E, 2S → C4',
    },
    transfer: /4×4 grid labeled A–D/,
  },
  {
    id: 'maps-4',
    grade: 'Class 4',
    title: 'Town Routes & Turns',
    step1: {
      controls: ['Trace Blue Route'],
      status: /Traced the Blue Route East on Main St/,
      callout: 'Ends: Post Office',
    },
    step2: {
      controls: ['Route A'],
      status: /Route A runs West on Main St/,
      wrongChoice: 1,
      wrongHint: /CLOSED barrier/,
      hintMatch: /without crossing the closed Footbridge/,
      correctChoice: 0,
      callout: 'Safe detour: Route A',
    },
    step3: {
      controls: ['Test Left turn'],
      status: /turning left aims straight North/,
      correctChoice: 0,
      callout: 'Turn left → Library',
    },
    transfer: /three street corners/,
  },
  {
    id: 'maps-5',
    grade: 'Class 5',
    title: 'Scale & Distance',
    step1: {
      controls: ['Measure Park → School'],
      status: /Measured 2 map blocks/,
      callout: '2 blocks = 200 m',
    },
    step2: {
      controls: ['Full walk'],
      status: /measures 4 blocks total/,
      wrongChoice: 0,
      wrongHint: /stops one block short/,
      hintMatch: /count the total number of blocks/,
      correctChoice: 1,
      callout: '4 blocks = 400 m',
    },
    step3: {
      controls: ['Compare both'],
      status: /Route A measures 3 blocks while Route B measures 5 blocks/,
      correctChoice: 1,
      callout: '2 fewer blocks = 400 m shorter',
    },
    transfer: /1 finger-width = 2 steps/,
  },
] as const;

async function expectTouchTargets(board: Locator) {
  const buttons = board.getByRole('button');
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await buttons.nth(i).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(48);
    expect(box!.height).toBeGreaterThanOrEqual(48);
  }
}

test('map lessons cover Classes 1–5 with distinct stages, valid choices, and non-spoiling hints', () => {
  expect(MAP_LESSONS).toHaveLength(5);
  expect(MAP_LESSONS.map((l) => l.id)).toEqual(['maps-1', 'maps-2', 'maps-3', 'maps-4', 'maps-5']);
  expect(new Set(MAP_LESSONS.map((l) => l.transfer)).size).toBe(5);

  const scenes = new Set<string>();
  for (let i = 0; i < MAP_LESSONS.length; i++) {
    const lesson = MAP_LESSONS[i];
    expect(lesson.grade).toBe(i + 1);
    expect(lesson.world).toBe('science');
    expect(lesson.art).toBe('map');
    expect(lesson.steps.map((s) => s.stage)).toEqual(['Watch', 'Try together', 'Try on your own']);

    for (const step of lesson.steps) {
      const visual = step.visual as unknown as MapVisual;
      expect(visual.kind).toBe('maps');
      expect(visual.grade).toBe(lesson.grade);
      expect(scenes.has(visual.scene)).toBe(false);
      scenes.add(visual.scene);

      const answer = step.choices[step.correct];
      expect(step.hint).not.toContain(answer);
      for (let c = 0; c < step.choices.length; c++) {
        if (c === step.correct) continue;
        const retry = step.retryHints?.[c];
        expect(retry?.trim().length).toBeGreaterThan(0);
        expect(retry).not.toContain(answer);
      }
    }
  }
  expect(scenes.size).toBe(15);
});

for (const item of MAP_CASES) {
  test(`${item.title} (${item.grade}) supports 320px keyboard exploration, hints, and saved progress`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: item.grade, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(item.title) }).click();

    const board = page.locator('.jr-maps');
    await expect(board).toBeVisible();
    await expect(board.locator('.jr-maps-callout')).toHaveCount(0);
    await expectTouchTargets(board);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    for (const label of item.step1.controls) {
      const ctrl = board.getByRole('button', { name: label, exact: true });
      await ctrl.press('Enter');
      await expect(ctrl).toHaveAttribute('aria-pressed', 'true');
    }
    await expect(board.getByRole('status')).toContainText(item.step1.status);
    await expect(board.getByRole('img')).toHaveAccessibleName(item.step1.status);

    // Exploring must not advance or persist progress before answering.
    await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();

    await page.getByRole('button', { name: 'Show me', exact: true }).click();
    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('.jr-maps-callout')).toHaveText(item.step1.callout);
    await page.getByRole('button', { name: /Next step/ }).click();

    if (item.id === 'maps-1') {
      await page.reload();
      await page.getByRole('button', { name: new RegExp(`^Continue ${item.title}`) }).click();
    }

    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
    await expect(board.locator('.jr-maps-callout')).toHaveCount(0);

    for (const label of item.step2.controls) {
      const ctrl = board.getByRole('button', { name: label, exact: true });
      await ctrl.press('Space');
      await expect(ctrl).toHaveAttribute('aria-pressed', 'true');
    }
    await expect(board.getByRole('status')).toContainText(item.step2.status);


    await answer(page,item.id,1,item.step2.wrongChoice).click();
    await expect(page.getByText('Try another answer.')).toBeVisible();
    await expect(page.getByText(item.step2.wrongHint)).toBeVisible();
    await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);

    await page.getByRole('button', { name: 'I need a hint', exact: true }).click();
    await expect(page.getByText(item.step2.hintMatch)).toBeVisible();

    await answer(page,item.id,1,item.step2.correctChoice).click();
    await expect(page.getByText('Great work!')).toBeVisible();
    await page.getByRole('button', { name: /Next step/ }).click();

    await expect(page.getByText(/Try on your own · 3\/3/)).toBeVisible();
    for (const label of item.step3.controls) {
      await board.getByRole('button', { name: label, exact: true }).click();
    }
    await expect(board.getByRole('status')).toContainText(item.step3.status);

    await answer(page,item.id,2,item.step3.correctChoice).click();
    await page.getByRole('button', { name: 'Finish activity', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    await expect(page.getByText(item.transfer)).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved[item.id]).toEqual({ version: 1, next: 2, complete: true });
  });

  test(`Classroom ${item.title} (${item.grade}) fits 1280x720, hides controls and solution before reveal, and never saves`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: item.grade, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(item.title) }).click();

    const board = page.locator('.jr-maps');
    const callouts = [item.step1.callout, item.step2.callout, item.step3.callout];

    for (let stepIdx = 0; stepIdx < 3; stepIdx++) {
      await expect(board).toBeVisible();
      await expect(board.getByRole('button')).toHaveCount(0);
      await expect(board.locator('.jr-maps-status')).toHaveCount(0);
      await expect(board.locator('.jr-maps-callout')).toHaveCount(0);
      await expect(board).not.toHaveAttribute('data-revealed', 'true');

      const reveal = page.getByRole('button', { name: 'Reveal answer', exact: true });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('group', { name: 'Answer choices' })).toBeInViewport({ ratio: 1 });
      await reveal.click();

      await expect(board).toHaveAttribute('data-revealed', 'true');
      await expect(board.locator('.jr-maps-callout')).toHaveText(callouts[stepIdx]);

      const next = page.getByRole('button', { name: stepIdx === 2 ? 'Finish activity' : /Next step/ });
      await expect(next).toBeInViewport({ ratio: 1 });
      await next.click();
    }

    await expect(page.getByRole('heading', { name: 'Independent classroom check' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  });
}
