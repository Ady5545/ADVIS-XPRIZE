import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce', video: 'off' });
test('Quark renders a dark visor and blue details on first mount', async ({page}, info) => {
  await page.goto('/?mode=workstation');
  const robot = page.locator('.wq-robot canvas');
  await expect(robot).toBeVisible();
  // Sample the actual composited image. A detached portal can have valid markup
  // while Three renders every material white.
  await expect.poll(async () => {
    const png = await robot.screenshot({path: info.outputPath('quark.png')});
    return page.evaluate(async data => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.drawImage(img, 0, 0, 100, 100);
      const pixels = ctx.getImageData(0, 0, 100, 100).data;
      let navy = 0, blue = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
        if (r < 60 && g < 85 && b > r + 12) navy++;
        if (r < 70 && b > 90 && b > r + 60) blue++;
      }
      return {visor: navy > 100, accents: blue > 40};
    }, png.toString('base64'));
  }, {timeout: 8000}).toEqual({visor:true, accents:true});
});
