import { test, expect, type Page } from '@playwright/test';

test.use({video:'off', reducedMotion:'reduce', viewport:{width:360,height:780}});
test.setTimeout(120000);
async function start(page: Page) {
  await page.goto('/?mode=workstation');
  await page.getByRole('button',{name:'Open Quark'}).click();
  const box = page.getByRole('textbox',{name:'Ask ADVIS'});
  return async (text:string, expected:RegExp) => {
    await box.fill(text);
    await box.press('Enter');
    await expect(page.locator('.workstation-quark-transcript p').last()).toContainText(expected);
  };
}

test('Quark text guidance, chemistry ambiguity and review survive absent WebGL', async ({page}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this:HTMLCanvasElement, type:string, ...args:any[]) {
      return type.includes('webgl') ? null : Reflect.apply(get,this,[type,...args]);
    } as typeof get;
  });
  const send = await start(page);
  const panel = page.getByRole('region',{name:'Quark commands'});
  const box = panel.getByRole('textbox',{name:'Ask ADVIS'});
  await box.fill('draft question');
  await panel.locator('input[type=file]').setInputFiles({ name: 'draft.txt', mimeType: 'text/plain', buffer: Buffer.from('draft') });
  await expect(panel.getByText('draft.txt',{exact:true})).toBeVisible();
  await box.press('Escape');
  await page.getByRole('button',{name:'Open Quark'}).press('Enter');
  await expect(box).toHaveValue('draft question');
  await panel.getByRole('button',{name:'Remove attachment draft.txt'}).click();
  await send('clear chat', /cannot be undone/);
  await send('cancel reset', /Nothing was reset/);
  await send('Why is water bent?', /104.5°/);
  await send('show alcohol', /methanol/);
  await send('compare water and ammonia', /Structure and bonding/);
  await send('How do I import STEP files?', /tessellation/);
  await send('build a blue ceramic mug', /illustrative model units/);
  await page.getByRole('button',{name:'Cancel build'}).click();
  await expect(page.locator('.workstation-quark-transcript p').last()).toContainText('Build cancelled');
  await expect(page.getByRole('button',{name:'Confirm build'})).toHaveCount(0);
  await expect(page.getByRole('textbox',{name:'Ask ADVIS'})).toBeInViewport();
});

test('Quark reads live solver and experiment contexts', async ({page}) => {
  const send = await start(page);
  await send('open Electronics Bench', /Electronics Bench is open/);
  await send('explain solver assumptions', /DC steady state/);
  await send('how do I wire an LED circuit?', /series resistor/);
  await send('open Robot Templates', /Robot Templates is open/);
  await send('explain robot motion', /does not verify hardware or simulate loads/);
  await send('open Innovation Lab', /Innovation Lab is open/);
  await send('summarize experiment results', /Carrier speed = input RPM/);
});

test('opening a teaching molecule makes graph provenance available', async ({page}) => {
  const send = await start(page);
  await send('Show me water', /Water.*104.5°/);
  await send('Where did these coordinates come from?', /local teaching coordinates/);
  await send('Describe this molecule', /3 atoms.*2 bonds/);
});
