import { worldTitle } from '../src/junior/worlds.mts';
import { expect, test } from '@playwright/test';

import { LESSONS } from '../src/junior/learning.mts';

test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

for (const activity of [
  { world: 'Maths World', name: 'Which has more?' },
  { world: 'Story World', name: 'A seed grows' },
  { world: 'Maths World', name: 'Pizza party' },
  { world: 'Maths World', name: 'Market Shop' },
  { world: 'Maths World', name: 'Across the hour' },
  ...LESSONS.filter(lesson => lesson.world === 'science' ||
    ['measure','sentence','invent','creative','robot','rhythm','clues','blocks','flipbook','word','place','charts','pipes','scenes','hops','comics','balance','weave','shelf','trains','pixels','calendar','endings','melody','plots','picnic','ramps','tiles','juice','poems','puppets','lifts','chance','mail','sorter','pots','tickets','posters','locks','prints','marbles','acting','belts','folds','pegs','dictionary','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(lesson.steps[0].visual.kind))
    .map(lesson => ({
      world:worldTitle(lesson.world),
      name:lesson.title,
      board:lesson.steps[0].visual.kind,
    })),
]) {
  test('short desktop projection keeps controls visible in ' + activity.name, async ({ page }) => {
    await page.goto('./?junior=1');
    await page.getByRole('button', { name: 'Classroom', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(activity.world) }).click();
    await page.locator('.jr-lesson').filter({has:page.getByText(activity.name,{exact:true})}).click();
    const view = page.getByRole('article', { name: 'Classroom projection' });
    for (let step = 0; step < 3; step++) {
      const prompt = view.getByRole('heading', { level: 1 });
      const reveal = view.getByRole('button', { name: 'Reveal answer' });
      const choices = view.getByRole('group', { name: 'Answer choices' });
      const feedback = view.getByRole('heading', { name: 'Let’s look at why.' });
      await expect(prompt).toBeFocused();
      await expect(prompt).toBeInViewport({ ratio: 1 });
      await expect(choices).toBeInViewport({ ratio: 1 });
      await expect(reveal).toBeInViewport({ ratio: 1 });
      await expect(feedback).toHaveCount(0);
      if('board' in activity && ['calendar','float','melody','endings','plots','picnic','ramps','tiles','tracks','juice','poems','puppets','lifts','states','chance','mail','sorter','pots','wind','tickets','posters','sound','locks','prints','marbles','acting','materials','belts','folds','pegs','dictionary','cycles','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(activity.board)){
        const experiment=view.locator('.jr-'+activity.board);
        await expect(experiment).toBeVisible();
        await expect(experiment.locator('button,output')).toHaveCount(0);
        if(['pegs','dictionary','cycles','signals','framing','bus','edits','rivers','cranes','dance','cookies','kitten','moon','mazes','bouquets','dials','spelling','seeds','bridges','kites','pyramids','meaning','pond','wheels','glass'].includes(activity.board)){
          await expect(experiment.getByRole('img')).not.toHaveAccessibleName(/solved|count so far|Sorted A to Z|even OK|odd error|✓/i);
        }
        if(activity.board==='belts')await expect(experiment).not.toContainText(/Same|Flip|Solved/);
        if(activity.board==='materials')await expect(experiment).not.toContainText(/FAIR TEST|UNFAIR|soaked/);
        if(activity.board==='marbles')await expect(experiment.getByRole('img')).not.toHaveAccessibleName(/Counts/);
        if(activity.board==='acting')await expect(experiment.getByRole('img')).toHaveAccessibleName('Pip is ready');
        if(activity.board==='folds')await expect(experiment).not.toContainText(/Matches target|Fully open/);
        if(activity.board==='wind'){
          await expect(experiment).not.toContainText(/Unfair|Fair test · only/);
          await expect(experiment.getByRole('img')).not.toHaveAccessibleName(/Unfair|Fair test · only/);
        }
        if(activity.board==='melody')await expect(experiment.getByRole('img')).toHaveAccessibleName(/missing note/);
      }
      await expect(view.locator('.jr-correct-label')).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Teacher notes' })).toHaveCount(0);

      await page.keyboard.press('Tab');
      if (await view.getByRole('button', { name: 'Read aloud' }).count()) {
        await expect(view.getByRole('button', { name: 'Read aloud' })).toBeFocused();
        await page.keyboard.press('Tab');
      }
      await expect(reveal).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(feedback).toBeFocused();
      await expect(feedback).toBeInViewport({ ratio: 1 });
      await expect(view.locator('.jr-correct-label')).toHaveCount(1);
      const next = view.getByRole('button', { name: /Next step|Finish activity/ });
      // Check before tabbing: focus scrolling must not mask a clipped control.
      await expect(next).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      await expect(next).toBeFocused();
      await page.keyboard.press('Enter');
    }
  });
}
