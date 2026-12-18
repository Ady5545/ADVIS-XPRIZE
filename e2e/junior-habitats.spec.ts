import {answer} from './junior-answer';
import { expect, test } from '@playwright/test';

const HABITAT_CASES = [
  {
    id: 'habitat-1',
    grade: 'Class 1',
    title: 'Animal Homes',
    step1: {
      control: 'Cool pond',
      status: /Shaded water and floating lily pads/,
      callout: 'Cool pond home',
    },
    step2: {
      control: 'Deep sea',
      status: /Deep ocean waves/,
      wrongChoice: 1,
      wrongHint: /Open ocean waves/,
      hintMatch: /branches to climb and food to tuck away/,
      correctChoice: 0,
    },
    step3: {
      control: 'Damp soil',
      status: /Dark underground tunnels/,
      correctChoice: 2,
    },
    transfer: /bird nest, ant hill, or shaded puddle/,
  },
  {
    id: 'habitat-2',
    grade: 'Class 2',
    title: 'What Habitats Provide',
    step1: {
      control: 'Rock burrow',
      status: /Shaded earth beneath the rock/,
      callout: 'Cool rock burrow',
    },
    step2: {
      control: 'Thin bare skin',
      status: /Freezing wind sweeps/,
      wrongChoice: 2,
      wrongHint: /Without a dense covering/,
      hintMatch: /Compare the three tests/,
      correctChoice: 0,
    },
    step3: {
      control: 'Shady floor',
      status: /Only dim dappled light/,
      correctChoice: 1,
    },
    transfer: /water, food or light, and shelter/,
  },
  {
    id: 'habitat-3',
    grade: 'Class 3',
    title: 'Adaptations in Action',
    step1: {
      control: 'Webbed foot',
      status: /Wide webbing spreads weight/,
      callout: 'Wide webbed feet',
    },
    step2: {
      control: 'Broad leaf',
      status: /Thin wide leaves lose moisture/,
      wrongChoice: 0,
      wrongHint: /Large thin leaves lose water/,
      hintMatch: /Compare how much moisture escapes/,
      correctChoice: 2,
    },
    step3: {
      control: 'Brown bark',
      status: /Speckled brown wings blend/,
      correctChoice: 1,
    },
    transfer: /bird feather, or shoe tread/,
  },
  {
    id: 'habitat-4',
    grade: 'Class 4',
    title: 'Meadow & Pond Food Chains',
    step1: {
      control: 'Sun → Grass',
      status: /Sunlight reaches green grass blades first/,
      callout: 'Makes food from sun',
    },
    step2: {
      control: 'Fish → Heron',
      status: /waterweed to small fish to heron/,
      wrongChoice: 0,
      wrongHint: /Plants stay rooted/,
      hintMatch: /Watch which way the glowing pulses travel/,
      correctChoice: 2,
    },
    step3: {
      control: 'Fewer grasshoppers',
      status: /very few grasshoppers/,
      correctChoice: 0,
    },
    transfer: /beginning with the Sun and one green plant/,
  },
  {
    id: 'habitat-5',
    grade: 'Class 5',
    title: 'Changing Habitats & Balance',
    step1: {
      control: 'Long drought',
      status: /Cracked mud replaces the pond/,
      callout: 'Plants wilt & animals move',
    },
    step2: {
      control: 'Planted reed bank',
      status: /Riverbank reeds trap mud/,
      wrongChoice: 0,
      wrongHint: /without emptying a flowing stream/,
      hintMatch: /Compare the bare soil bank/,
      correctChoice: 1,
    },
    step3: {
      control: 'Tree corridor',
      status: /strip of trees links both woods/,
      correctChoice: 0,
    },
    transfer: /one way to protect living things there/,
  },
] as const;

for (const item of HABITAT_CASES) {
  test(`${item.title} (${item.grade}) supports 320px keyboard exploration, hints, and saved progress`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: item.grade, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(item.title) }).click();

    const board = page.locator('.jr-habitat');
    await expect(board).toBeVisible();
    await expect(board.locator('.jr-habitat-callout')).toHaveCount(0);

    const step1Control = board.getByRole('button', { name: item.step1.control, exact: true });
    await step1Control.press('Enter');
    await expect(step1Control).toHaveAttribute('aria-pressed', 'true');
    await expect(board.getByRole('status')).toContainText(item.step1.status);
    await expect(board.getByRole('img')).toHaveAccessibleName(item.step1.status);

    const box = await step1Control.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    // Exploring alone must not advance or persist progress.
    await expect(page.getByRole('button', { name: /Next step/ })).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();

    await page.getByRole('button', { name: 'Show me', exact: true }).click();
    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('.jr-habitat-callout')).toHaveText(item.step1.callout);
    await page.getByRole('button', { name: /Next step/ }).click();

    if (item.id === 'habitat-1') {
      await page.reload();
      await page.getByRole('button', { name: new RegExp(`^Continue ${item.title}`) }).click();
    }

    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
    await expect(board.locator('.jr-habitat-callout')).toHaveCount(0);

    await board.getByRole('button', { name: item.step2.control, exact: true }).press('Space');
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
    await board.getByRole('button', { name: item.step3.control, exact: true }).click();
    await expect(board.getByRole('status')).toContainText(item.step3.status);

    await answer(page,item.id,2,item.step3.correctChoice).click();
    await page.getByRole('button', { name: 'Finish activity', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Look what you learned!' })).toBeVisible();
    await expect(page.getByText(item.transfer)).toBeVisible();

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved[item.id]).toEqual({ version: 1, next: 2, complete: true });
  });
}

for (const item of [
  {
    title: 'Animal Homes',
    preRevealImg: /Mini habitats showing sunny dry sand, a cool pond, and a high tree branch/,
    callout: 'Cool pond home',
  },
  {
    title: 'Changing Habitats & Balance',
    preRevealImg: /Village pond scene showing water level, reeds, and pond animals/,
    callout: 'Plants wilt & animals move',
  },
]) {
  test(`projected ${item.title} hides controls and solution until teacher reveal and never saves`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/?junior=1');

    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: 'Science & Our World', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(item.title) }).click();

    const board = page.locator('.jr-habitat');
    await expect(board).toBeVisible();
    await expect(board.getByRole('button')).toHaveCount(0);
    await expect(board.locator('.jr-habitat-status')).toHaveCount(0);
    await expect(board.locator('.jr-habitat-callout')).toHaveCount(0);
    await expect(board.getByRole('img')).toHaveAccessibleName(item.preRevealImg);

    const reveal = page.getByRole('button', { name: 'Reveal answer' });
    await expect(reveal).toBeInViewport({ ratio: 1 });
    await reveal.click();

    await expect(board).toHaveAttribute('data-revealed', 'true');
    await expect(board.locator('.jr-habitat-callout')).toHaveText(item.callout);

    const nextStep = page.getByRole('button', { name: /Next step/ });
    await expect(nextStep).toBeInViewport({ ratio: 1 });
    await nextStep.click();
    await expect(board.locator('.jr-habitat-callout')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
  });
}
