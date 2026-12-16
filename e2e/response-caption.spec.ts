import { expect, test } from '@playwright/test';

test('response caption stays for speech, then clears without deleting the conversation', async ({ page }) => {
  const reply = "Hello! I'm ADVIS, ready to help you explore science, engineering, and the active scientific workspace. You can ask me a question, open a lesson, use a model, or inspect a familiar scientific idea from a new angle. I can walk through each step and help you make sense of the result.";
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window.speechSynthesis, 'speak', {
      value(utterance: SpeechSynthesisUtterance) {
        utterance.dispatchEvent(new Event('start'));
        window.addEventListener('test-finish-caption-speech', () => utterance.dispatchEvent(new Event('end')), { once: true });
      },
    });
  });
  await page.route('**/api/advis', route => route.fulfill({ json: { reply } }));
  await page.goto('/?mode=workstation');
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.clock.install();
  const input = page.getByRole('textbox', { name: 'Ask ADVIS' });
  const caption = page.getByRole('status', { name: 'ADVIS spoken response' });
  const live = caption.getByText('A.D.V.I.S. // LIVE VOICE OUTPUT', { exact: true });
  const idle = caption.getByText('A.D.V.I.S. // RESPONSE', { exact: true });
  const ask = async () => {
    await input.fill('Hello');
    await input.press('Enter');
    await expect(live).toBeVisible();
    await page.clock.runFor(80);
  };
  const endSpeech = async () => {
    await page.evaluate(() => window.dispatchEvent(new Event('test-finish-caption-speech')));
    await expect(idle).toBeVisible();
  };

  await ask();
  await page.clock.fastForward(9000);
  await expect(live).toBeVisible();
  await endSpeech();
  await page.clock.fastForward(3000);
  await expect(caption).toContainText(reply);
  await ask();
  await page.clock.fastForward(6000);
  await expect(live).toBeVisible();
  await endSpeech();
  await page.clock.fastForward(7000);
  await expect(caption).toContainText(reply);
  await page.clock.fastForward(1200);
  await expect(caption).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Recent conversation' }).getByText(reply, { exact: false })).toHaveCount(2);
});
