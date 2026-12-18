import {answer} from './junior-answer';
import { LESSONS } from '../src/junior/learning.mts';
import { test, expect } from '@playwright/test';

for (const [grade, width] of [[2,320],[3,360],[4,390]]) {
  test('Class '+grade+' sharing works without sound and resumes the next step', async ({page}) => {
    await page.setViewportSize({width,height:800});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?junior=1');
    const button = (name: string | RegExp) => page.getByRole('button',{name,exact:true});
    await button('Maths World').click();
    await button('Class '+grade).click();
    const lessons = page.getByRole('list',{name:'Activities'}).getByRole('button');
    await expect(lessons).toHaveCount(LESSONS.filter(l=>l.world==='maths' && l.grade===grade).length);
    await lessons.filter({hasText:/Share the mangoes|Pizza party|Same share/}).click();
    await button('Give 1 to friend 1').press('Enter');
    await expect(page.locator('.jr-share-status')).toContainText('Friend 1 has 1');
    await button('Undo').click();
    await expect(button('Undo')).toBeDisabled();
    await expect(page.locator('.jr-share text').first()).toHaveText('');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await button('Show me').click();
    await expect(page.locator('.jr-share text').first()).toHaveText('1');
    await button(/Next step/).click();
    await page.reload();
    await button(/^Continue /).first().click();
    await expect(page.getByText(/Try together · 2\/3/)).toBeVisible();
    await expect(button('Undo')).toBeDisabled();

    await answer(page,'sharing-'+grade,1,1).click();
    await expect(button(/Next step/)).toHaveCount(0);
    await answer(page,'sharing-'+grade,1,grade===3 ? 2 : 0).click();
    await button(/Next step/).click();
    await answer(page,'sharing-'+grade,2,grade===3 ? 0 : 2).click();
    await button('Finish activity').click();
    const saved = await page.evaluate(()=>JSON.parse(localStorage.getItem('advis.junior.progress.v1') || '{}'));
    expect(saved).toEqual({['sharing-'+grade]:{version:1,next:2,complete:true}});
    await button('Junior home').click();
    await button('Maths World').click();
    await expect(button('All')).toHaveAttribute('aria-pressed','true');
  });
}

test('projected pizza waits for teacher reveal and never saves', async ({page})=>{
  await page.goto('/?junior=1');
  await page.getByRole('button',{name:'Classroom',exact:true}).click();
  await page.getByRole('button',{name:'Maths World'}).click();
  await page.getByRole('button',{name:/Pizza party/}).click();
  await expect(page.locator('.jr-share button')).toHaveCount(0);
  await expect(page.locator('.jr-share text')).toHaveText(['','','','','','']);
  await page.getByRole('button',{name:'Reveal answer'}).click();
  await expect(page.locator('.jr-share text')).toHaveText(['1','1','1','2','2','2']);
  await page.getByRole('button',{name:/Next step/}).click();
  expect(await page.evaluate(()=>localStorage.getItem('advis.junior.progress.v1'))).toBeNull();
});
