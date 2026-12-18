import { expect, test, type Page } from '@playwright/test';

const reply = "Hello! I'm ADVIS, ready to help you explore science, engineering, and the active scientific workspace.";

async function openQuark(page: Page) {
  await page.route('**/api/advis', route => route.fulfill({ json: { reply } }));
  await page.goto('/?mode=workstation');
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const input = page.getByRole('textbox', { name: 'Ask ADVIS' });
  return {
    caption: page.getByRole('status', { name: 'ADVIS spoken response' }),
    transcript: page.getByRole('region', { name: 'Recent conversation' }),
    ask: async () => {
      await input.fill('Hello');
      await input.press('Enter');
    },
  };
}

async function signal(page: Page, type: 'end' | 'error' | 'boundary', index?: number, older = false) {
  await page.evaluate(({ type, index, older }) => {
    window.dispatchEvent(new CustomEvent('test-caption-speech', { detail: { type, index, older } }));
  }, { type, index, older });
}

test('spoken caption follows word timing and clears at the end event', async ({ page }) => {
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    Object.defineProperty(window.speechSynthesis, 'speak', {
      value(utterance: SpeechSynthesisUtterance) {
        if (!utterance.text) return;
        utterances.push(utterance);
        utterance.dispatchEvent(new Event('start'));
        if (utterances.length === 1) {
          utterance.dispatchEvent(new SpeechSynthesisEvent('boundary', { utterance, charIndex: 0, name: 'word' }));
        }
      },
    });
    window.addEventListener('test-caption-speech', event => {
      const { type, index, older } = (event as CustomEvent).detail;
      const utterance = utterances.at(older ? -2 : -1)!;
      const message = type === 'boundary'
        ? new SpeechSynthesisEvent(type, { utterance, charIndex: index, name: 'word' })
        : new Event(type);
      utterance.dispatchEvent(message);
    });
  });

  const { caption, transcript, ask } = await openQuark(page);
  const visible = caption.locator('p');
  await ask();
  await expect(visible).not.toHaveText(reply);
  await expect(visible).toBeVisible();
  await expect(visible).toHaveText('Hello!');
  await signal(page, 'boundary', reply.indexOf('ready'));
  await expect(visible).toHaveText("Hello! I'm ADVIS, ready");
  await signal(page, 'end');
  await expect(caption).toHaveCount(0, { timeout: 600 });
  await expect(transcript.getByText(reply)).toBeVisible();

  await ask();
  await expect(visible).toBeVisible();
  await signal(page, 'end', undefined, true);
  await expect(visible).toBeVisible();
  await expect.poll(async () => (await visible.textContent())?.length).toBeGreaterThan(1);
  await expect(visible).not.toHaveText(reply);
  await signal(page, 'error');
  await expect(caption).toHaveCount(0, { timeout: 600 });
  await expect(transcript.getByText(reply)).toHaveCount(2);
});

test('text-only response remains static and still times out', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }));
  const { caption, transcript, ask } = await openQuark(page);
  await page.clock.install();
  await ask();
  await expect(caption.locator('p')).toHaveText(reply);
  await page.clock.fastForward(7000);
  await expect(caption.locator('p')).toHaveText(reply);
  await page.clock.fastForward(1300);
  await expect(caption).toHaveCount(0);
  await expect(transcript.getByText(reply)).toBeVisible();
});
