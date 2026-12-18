import { test, expect } from '@playwright/test';
import { drawsAcrossFrames, trackCanvasDraws } from './rendering';
import { homeWorkspace, openHomeModule, openQuickStart, revealAllTools, workspaceNav } from './navigation';

test('home presents the ADVIS shell without stale catalog-count claims', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  await expect(page).toHaveTitle(/ADVIS/i);
  await expect(page.getByRole('navigation', { name: 'Workspace navigation' })).toBeVisible();
  await expect(page.getByText('18 Verified Molecules', { exact: true })).toHaveCount(0);
  await expect(page.getByText('14 Mechanical Systems', { exact: true })).toHaveCount(0);
  await expect(homeWorkspace(page).getByRole('button', { name: 'Learn', exact: true })).toBeVisible();
});

test('mobile navigation keeps Home visible and secondary destinations discoverable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?mode=workstation');

  const navigation = workspaceNav(page);
  await expect(navigation).toBeVisible();
  await expect(navigation.getByRole('link', { name: 'ADVIS Home' })).toBeVisible();

  await revealAllTools(page);
  await expect(navigation.getByRole('button', { name: 'CAD Reference Lab', exact: true })).toBeVisible();
  await navigation.getByRole('button', { name: 'System', exact: true }).click();
  await expect(navigation.getByRole('button', { name: 'Gesture Control', exact: true })).toBeVisible();

  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});

test('all current destinations remain available to desktop navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  const navigation = workspaceNav(page);
  await expect(navigation.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  await expect(navigation.getByRole('button', { name: 'Dashboard', exact: true })).toBeVisible();
  await expect(navigation.getByRole('button', { name: 'ADVIS Junior', exact: true })).toBeVisible();
  await revealAllTools(page);
  for (const label of [
    'Molecules',
    'Engineering',
    'CAD Reference Lab',
    'Innovation Lab',
    'Compare',
    'Demonstrations',
    'Lessons',
  ]) {
    await expect(navigation.getByRole('button', { name: label, exact: true })).toBeVisible();
  }
  await navigation.getByRole('button', { name: 'System', exact: true }).click();
  for (const label of ['Gesture Control', 'Telemetry', 'Settings', 'About ADVIS']) {
    await expect(navigation.getByRole('button', { name: label, exact: true })).toBeVisible();
  }
});


test('command dock exposes meaningful names for its primary controls', async ({ page }) => {
  await page.goto('/?mode=workstation');

  await page.getByRole('button', { name: 'Open Quark' }).click();
  await expect(page.getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Attach a file' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Turn on ADVIS wake word', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send command' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open settings' })).toBeVisible();
});


test('Quark opens its command composer and quick actions launch real Workstation tools', async ({ page }) => {
  await page.goto('/?mode=workstation');

  await page.getByRole('button', { name: 'Open Quark' }).click();
  const quark = page.getByRole('region', { name: 'Quark commands' });
  await expect(quark).toBeVisible();
  const composer = quark.getByRole('textbox', { name: 'Ask ADVIS' });
  await expect(composer).toBeFocused();

  await quark.getByRole('button', { name: 'Open molecular library' }).click();
  await expect(page.getByRole('dialog', { name: /molecular library/i })).toBeVisible();
});

test('Quark restores focus and retains the composer draft across keyboard docking', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?mode=workstation');
  const launcher = page.getByRole('button', { name: 'Open Quark' });
  await expect(launcher).toBeVisible();
  await launcher.focus();
  await launcher.press('Enter');
  const composer = page.getByRole('textbox', { name: 'Ask ADVIS' });
  await expect(composer).toBeFocused();
  await composer.fill('Inspect the V8 crankshaft');
  await composer.press('Escape');
  await expect(launcher).toBeFocused();
  await expect(composer).toHaveCount(0);
  await launcher.press('Enter');
  await expect(composer).toHaveValue('Inspect the V8 crankshaft');
});

test('engine capability questions do not open spatial models', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const composer = page.getByRole('textbox', { name: 'Ask ADVIS' });
  for (const question of ['what all can v12 engine do?', 'how does the v8 engine work?']) {
    if (question.startsWith('how')) {
      await page.goto('/?mode=workstation');
      await page.getByRole('button', { name: 'Open Quark' }).click();
    }
    await composer.fill(question);
    await page.getByRole('button', { name: 'Send command' }).click();
    await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
    await expect(composer).toBeVisible();
  }
});

test('Quark answers an RPM question without running it as a command', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.getByRole('textbox', { name: 'Ask ADVIS' }).fill('What would happen if I set the engine to 3,000 RPM?');
  await page.getByRole('button', { name: 'Send command' }).click();
  await expect(page.getByRole('region', { name: 'Recent conversation' }).getByText(/50 revolutions per second/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
});

test('Quark reviews voice input, captions answers and plays only the recorded intro', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    let starts = 0;
    let spokenAnswers = 0;
    let paused = 0;
    const recordings: string[] = [];
    let emit: (text: string) => void;
    Object.defineProperty(navigator, 'permissions', {
      value: { query: async () => new EventTarget() },
    });
    Object.defineProperty(window, 'SpeechRecognition', {
      value: class {
        onresult?: (event: unknown) => void;
        onstart?: () => void;
        onend?: () => void;
        start() { starts++; this.onstart?.(); }
        stop() { this.onend?.(); }
        abort() { this.stop(); }
        constructor() {
          emit = text => this.onresult?.({
            resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })],
          });
        }
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [],
        speak: () => { spokenAnswers++; },
        cancel: () => {},
      },
    });
    Object.defineProperty(window, 'Audio', {
      value: class {
        onplaying?: () => void;
        constructor(source: string) { recordings.push(source); }
        async play() { this.onplaying?.(); }
        pause() { paused++; }
      },
    });
    Object.assign(window, {
      voiceTest: {
        starts: () => starts, emit: (text: string) => emit(text),
        spokenAnswers: () => spokenAnswers,
        recordings: () => recordings,
        paused: () => paused,
      },
    });
  });
  let requestCount = 0;
  await page.route('**/api/advis', async route => {
    requestCount++;
    expect(route.request().postDataJSON().message).toBe('Why does sunlight look white?');
    await route.fulfill({ json: { reply: 'Sunlight combines many visible wavelengths.', status: 'online' } });
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  expect(await page.evaluate('window.voiceTest.starts()')).toBe(0);
  await page.getByRole('button', { name: 'Turn on ADVIS wake word' }).click();
  await expect.poll(() => page.evaluate('window.voiceTest.starts()')).toBe(1);
  await page.evaluate('window.voiceTest.emit("Hey Quark, Open the V8 engine.")');
  const review = page.getByRole('textbox', { name: 'Quark heard' });
  await expect(review).toHaveValue('Open the V8 engine.');
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  expect(requestCount).toBe(0);
  await review.fill('Why does sunlight look white?');
  await page.getByRole('button', { name: 'Send transcript' }).click();
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  const stop = page.getByRole('button', { name: 'Stop speaking' });
  const caption = page.getByRole('status', { name: 'ADVIS spoken response' });
  await expect(caption.locator('p')).toHaveText('Sunlight combines many visible wavelengths.');
  await expect(stop).toHaveCount(0);
  await page.locator('.wq-audio summary').click();
  await page.getByRole('button', { name: 'Show latest answer' }).click();
  await expect(caption.locator('p')).toHaveText('Sunlight combines many visible wavelengths.');
  expect(await page.evaluate('window.voiceTest.spokenAnswers()')).toBe(0);
  expect(await page.evaluate('window.voiceTest.recordings()')).toEqual([]);

  const intro = page.getByRole('button', { name: 'Hear Quark’s intro' });
  await intro.click();
  await expect(stop).toBeVisible();
  expect(await page.evaluate('window.voiceTest.recordings()')).toEqual([expect.stringMatching(/audio\/quark-intro\.mp3$/)]);
  await stop.click();
  await expect(stop).toHaveCount(0);
  expect(await page.evaluate('window.voiceTest.paused()')).toBe(1);
  await intro.click();
  await expect(stop).toBeVisible();
  const mute = page.getByRole('button', { name: 'Mute Quark' });
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await expect(stop).toHaveCount(0);
  await mute.click();
  const captions = page.getByRole('button', { name: 'Captions only' });
  await captions.click();
  await expect(captions).toHaveAttribute('aria-pressed', 'true');
  await intro.click();
  await expect(caption.locator('p')).toContainText('Hi, I’m Quark.');
  expect(await page.evaluate('window.voiceTest.recordings()')).toHaveLength(2);
  expect(await page.evaluate('window.voiceTest.spokenAnswers()')).toBe(0);
  await expect(stop).toHaveCount(0);
  expect(requestCount).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.getByText(/Wake word listening is paused/)).toBeVisible();
});

test('Quark navigates actual Workstation modules and goes back from a native dialog', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const composer = page.getByRole('textbox', { name: 'Ask ADVIS' });
  const send = async (command: string) => {
    await composer.fill(command);
    await page.getByRole('region', { name: 'Quark commands' }).getByRole('button', { name: 'Send command', exact: true }).click();
  };
  await send('Open CAD Reference Lab');
  const cad = page.getByRole('dialog', { name: /CAD Reference Lab/i });
  await expect(cad.getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
  await expect(cad.getByText('CAD Reference Lab is open.', { exact: false })).toBeVisible();
  await send('Could you open Electronics Bench?');
  const bench = page.getByRole('dialog', { name: /Electronics Bench/i });
  await expect(bench.getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
  await expect(bench.getByRole('button', { name: 'Wire an LED', exact: true })).toBeVisible();
  await expect(bench.getByRole('button', { name: 'Load a V8 engine' })).toHaveCount(0);
  await send('go back');
  await expect(cad.getByRole('textbox', { name: 'Ask ADVIS' })).toBeVisible();
  await send('close this');
  await expect(cad).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await send('search the catalog for engines');
  const choices = page.getByRole('region', { name: 'Catalog matches' });
  await expect(choices.getByRole('button', { name: /V8/i }).first()).toBeVisible();
  await choices.getByRole('button', { name: /More/ }).click();
  await expect(choices.getByRole('button', { name: /V12/i }).first()).toBeVisible();
  await choices.getByRole('button', { name: /More/ }).click();
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await choices.getByRole('button', { name: /Cross-Plane V8 Powertrain/i }).click();
  await expect(page.getByRole('region', { name: 'Suggested next steps' }).getByRole('button', { name: 'Close model' })).toBeVisible();
  await send('return home');
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
  await send('find water');
  await expect(choices.getByRole('button', { name: /^Water\b/i }).first()).toBeVisible();
});

test('an offline question about a V12 does not open the model', async ({ page }) => {
  await page.route('**/api/advis', route => route.abort());
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.getByRole('textbox', { name: 'Ask ADVIS' }).fill('What can the V12 engine do?');
  await page.getByRole('button', { name: 'Send command' }).click();
  await expect(page.getByRole('region', { name: 'Recent conversation' }).getByText(/couldn’t reach the answer service/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'ADVIS home workspace' })).toBeVisible();
});


test('Quark’s command field stays unadorned for pointer and keyboard focus', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const quark = page.getByRole('region', { name: 'Quark commands' });
  const composer = quark.getByRole('textbox', { name: 'Ask ADVIS' });
  await expect(composer).toBeFocused();

  await composer.press('Shift+Tab');
  const attach = quark.getByRole('button', { name: 'Attach a file' });
  await expect(attach).toBeFocused();
  await expect(attach).toHaveCSS('outline-style', 'solid');
  await composer.click();
  await expect(composer).toBeFocused();
  await expect(composer).toHaveCSS('outline-style', 'none');
  await expect(composer).toHaveCSS('box-shadow', 'none');
  await expect(composer).toHaveCSS('border-bottom-width', '0px');

  await composer.press('Shift+Tab');
  await attach.press('Tab');
  await expect(composer).toBeFocused();
  await expect(composer).toHaveCSS('outline-style', 'none');
  await expect(composer).toHaveCSS('border-bottom-width', '0px');
  await composer.press('A');
  await expect(composer).toHaveValue(/a/i);
});

test('Lessons opens the existing interactive lessons module', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await openHomeModule(page, 'Learn', 'Lessons');
  await expect(page.getByRole('heading', { name: 'INTERACTIVE LESSONS', exact: true })).toBeVisible();
});


test('module views use an accessible dialog shell and return home on close', async ({ page }) => {
  await page.goto('/?mode=workstation');
  await openHomeModule(page, 'Explore', 'Molecules');

  const dialog = page.getByRole('dialog', { name: /molecular library/i });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: /molecular library/i })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close module' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(homeWorkspace(page).getByRole('button', { name: 'Molecules', exact: true })).toBeVisible();
  await homeWorkspace(page).getByRole('button', { name: 'Back to Core' }).click();
  await expect(homeWorkspace(page).getByRole('button', { name: 'Learn', exact: true })).toBeVisible();
});


test('ADVIS shell uses the ice-blue workstation theme', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  const launchpad = page.getByRole('region', { name: 'ADVIS home workspace' });
  await expect(launchpad).toBeVisible();

  const theme = await page.evaluate(() => ({
    canvas: getComputedStyle(document.documentElement).getPropertyValue('--advis-canvas').trim().toLowerCase(),
    primary: getComputedStyle(document.documentElement).getPropertyValue('--advis-red').trim().toLowerCase(),
    pageBackground: getComputedStyle(document.body).backgroundColor,
  }));
  expect(theme.canvas).toBe('#a9cce5');
  expect(theme.primary).toBe('#006e92');
  expect(theme.pageBackground).not.toBe('rgb(0, 0, 0)');
  await expect(workspaceNav(page)).toHaveCSS('color', 'rgb(16, 36, 54)');

  const launchpadBox = await launchpad.boundingBox();
  expect(launchpadBox).not.toBeNull();
  expect(launchpadBox!.x).toBeGreaterThanOrEqual(0);
  expect(launchpadBox!.x + launchpadBox!.width).toBeLessThanOrEqual(1366 + 1);

  const homeSurface = await launchpad.evaluate((element) => {
    const style = getComputedStyle(element);
    return { background: style.backgroundColor, text: style.color };
  });
  expect(homeSurface.background).not.toContain('255, 255, 255');
  const homeTextChannels = homeSurface.text.match(/\d+/g)?.map(Number) ?? [];
  expect(homeTextChannels).toHaveLength(3);
  expect(Math.max(...homeTextChannels)).toBeLessThan(80);

  const primaryCard = launchpad.getByRole('button', { name: 'Explore', exact: true });
  const cardStyle = await primaryCard.evaluate((element) => {
    const style = getComputedStyle(element);
    return { radius: style.borderTopLeftRadius, borderColor: style.borderTopColor, background: style.backgroundColor };
  });
  expect(parseFloat(cardStyle.radius)).toBeGreaterThanOrEqual(15);
  expect(cardStyle.borderColor).not.toBe('rgba(0, 0, 0, 0)');
  expect(cardStyle.background).not.toContain('255, 255, 255');

  await revealAllTools(page);
  await expect(page.getByRole('button', { name: 'V8 Engine', exact: true })).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
});


test('the home methane quick start resolves through its canonical compound name and closes cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  await openQuickStart(page, 'Methane · CH₄');

  await expect(page.getByRole('heading', { name: 'Molecular Builder' })).toBeVisible();
  await expect(page.getByText(/matches multiple compounds/i)).toHaveCount(0);

  await page.getByRole('button', { name: 'Close builder' }).click();
  await expect(page.getByRole('heading', { name: 'Molecular Builder' })).toHaveCount(0);
  await expect(page.getByText(/matches multiple compounds/i)).toHaveCount(0);
});

test('Molecular Library includes methane and routes its 3D action through the shared resolver', async ({ page }) => {
  // Opening the builder renders a 3D scene, which can exceed the default limit on headless CI.
  test.slow();
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');
  await openHomeModule(page, 'Explore', 'Molecules');

  const dialog = page.getByRole('dialog', { name: /molecular library/i });
  await expect(dialog.getByRole('button', { name: /Inspect .* 3D model/ })).toHaveCount(18);
  await expect(dialog.getByText('Methane', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('article', { name: 'Water' }).getByText('104.5°', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('article', { name: 'Methane' }).getByText('109.5°', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('article', { name: 'Sulfur Hexafluoride' }).getByText('90.0°, 180.0°', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('article', { name: 'Water' }).getByText('Polar (1.85 D)', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Common compounds', exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Common compounds', exact: true }).click();
  await expect(dialog.getByText('NaCl', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'ALL', exact: true }).click();

  await dialog.getByRole('button', { name: 'Inspect Methane 3D model' }).click();
  await expect(page.getByRole('heading', { name: 'Molecular Builder' })).toBeVisible();
  await expect(page.getByText(/matches multiple compounds/i)).toHaveCount(0);
});


test('molecular comparison reports full angles and names both controls', async ({ page }) => {
  await trackCanvasDraws(page);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');
  await openHomeModule(page, 'Explore', 'Compare');
  const dialog = page.getByRole('dialog', { name: /scientific comparator/i });
  const a = dialog.getByRole('combobox', { name: /select specimen a/i });
  const b = dialog.getByRole('combobox', { name: /select specimen b/i });
  await expect(a).toHaveValue('H2O');
  await expect(b).toHaveValue('H2S');
  await expect(dialog.getByText('104.5°', { exact: true })).toBeVisible();
  await expect(dialog.getByText('92.1°', { exact: true })).toBeVisible();
  await expect(dialog.getByText('Polar (1.85 D)', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: /lone pair steric effect/i }).click();
  await expect(a).toHaveValue('CH4');
  await expect(b).toHaveValue('NH3');
  await expect(dialog.getByText('109.5°', { exact: true })).toBeVisible();
  await expect(dialog.getByText('107.3°', { exact: true })).toBeVisible();
  const scene = page.locator('canvas[data-engine^="three.js"]');
  await expect.poll(() => drawsAcrossFrames(scene)).toBeGreaterThan(0);
});

test('closing an in-flight chemistry lookup suppresses late resolver errors', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  let releaseResponse!: () => void;
  const responseReleased = new Promise<void>((resolve) => {
    releaseResponse = resolve;
  });
  let requestStarted = false;

  await page.route('**/api/chemistry', async (route) => {
    requestStarted = true;
    await responseReleased;
    await route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({
        error: 'This molecular formula matches multiple compounds. Choose a specific candidate or enter its CID; ADVIS will not guess which isomer you intended.',
        candidates: [
          { name: 'methane', formula: 'CH4', cid: 297 },
          { name: 'tetradeuteriomethane', formula: 'CH4', cid: 123070 },
        ],
      }),
    });
  });

  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.getByRole('textbox', { name: 'Ask ADVIS' }).fill('show me the molecular structure of caffeine');
  await page.getByRole('button', { name: 'Send command' }).click();

  await expect.poll(() => requestStarted).toBe(true);
  await expect(page.getByText('Resolving molecule')).toBeVisible();

  try {
    await expect(page.getByRole('button', { name: 'Close builder' })).toBeVisible({ timeout: 1500 });
    await page.getByRole('button', { name: 'Close builder' }).click();
  } finally {
    releaseResponse();
  }

  await expect(page.getByText(/matches multiple compounds/i)).toHaveCount(0);
  await expect(page.getByText('Resolving molecule')).toHaveCount(0);
});



test('Engineering catalog displays every spatial model and its derived disciplines', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/?mode=workstation');

  await openHomeModule(page, 'Explore', 'Engineering');

  const dialog = page.getByRole('dialog', { name: /engineering catalog/i });
  await expect(dialog.getByRole('heading', { name: 'ENGINEERING CATALOG', exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: /Inspect .* 3D model/ })).toHaveCount(53);
  await expect(dialog.getByRole('button', { name: 'Astronomy', exact: true })).toBeVisible();
});

test('headphone model requests construct a local assembly without hosted reasoning', async ({ page }) => {
  let remoteRequests = 0;
  await page.route(/\/api\/(?:advis|chemistry)(?:\?|$)/, route => {
    remoteRequests += 1;
    return route.abort();
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const command = page.getByRole('textbox', { name: 'Ask ADVIS' });
  await command.fill('show me JBL 500 Pro headphones');
  await page.getByRole('button', { name: 'Send command' }).click();

  await expect(page.getByText('Over-Ear Headphones (Illustrative Assembly)', { exact: true }).first()).toBeVisible();
  expect(remoteRequests).toBe(0);
});

test('show me Thar Roxx opens the dedicated model without hosted reasoning', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  let remoteRequests = 0;
  await page.route(/\/api\/(?:advis|chemistry)(?:\?|$)/, route => {
    remoteRequests += 1;
    return route.abort();
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.getByRole('textbox', { name: 'Ask ADVIS' }).fill('SHOW ME THAR ROXX');
  await page.getByRole('button', { name: 'Send command' }).click();
  await expect(page.getByText('Mahindra Thar ROXX', { exact: true }).first()).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
  // Capture after the model-entry choreography, not just after its title appears.
  await page.waitForTimeout(1800);
  await page.screenshot({ path: info.outputPath('audit-thar-assembled.png'), timeout: 30_000 });
  const explode = page.getByRole('button', { name: 'Exploded View', exact: true }).first();
  await explode.click();
  await expect(page.getByText('EXPLODED', { exact: true }).first()).toBeVisible();
  await page.waitForTimeout(1800);
  await page.screenshot({ path: info.outputPath('audit-thar-exploded.png'), timeout: 30_000 });
  expect(remoteRequests).toBe(0);
});

test('arbitrary model requests are handled locally and accept explicit assembly geometry', async ({ page }) => {
  let serviceRequests = 0;
  await page.route(/\/api\/(?:advis|chemistry|generate-structure)(?:\?|$)/, route => {
    serviceRequests += 1;
    return route.abort();
  });
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const command = page.getByRole('textbox', { name: 'Ask ADVIS' });
  const send = page.getByRole('button', { name: 'Send command' });
  await command.fill('show me the Zytheron Pro Mk 7');
  await send.click();
  await expect(page.getByText(/No local model or category template matched/).first()).toBeVisible();

  await command.fill('build assembly {"name":"Inspection Fixture","parts":[{"id":"base","name":"Base plate","shape":"rounded-box","size":[3,0.2,2]},{"id":"pin","name":"Locating pin","shape":"cylinder","size":[0.25,1,0.25],"position":[0,0.6,0],"explode":[0,1,0]}]}');
  await send.click();
  await expect(page.getByText('Inspection Fixture', { exact: true }).first()).toBeVisible();
  expect(serviceRequests).toBe(0);
});


test('natural language local design generates shaped geometry and retains inspection controls', async ({ page }, info) => {
  test.setTimeout(120_000);
  let remote = 0;
  await page.route(/\/api\/(?:advis|chemistry|generate-structure)(?:\?|$)/,route=>{remote++;return route.abort();});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const command=page.getByRole('textbox',{name:'Ask ADVIS'});
  const send=page.getByRole('button',{name:'Send command',exact:true});
  await command.fill('build a blue ceramic mug');await send.click();
  await page.getByRole('button',{name:'Confirm build',exact:true}).click();
  await expect(page.getByText('Ceramic Mug',{exact:true}).first()).toBeVisible();
  await page.waitForTimeout(1800);
  await page.screenshot({path:info.outputPath('audit-local-mug.png'),timeout:30000});
  await page.getByRole('button',{name:'Exploded View',exact:true}).first().click();
  await expect(page.getByText('EXPLODED',{exact:true}).first()).toBeVisible();
  await command.fill('generate a table lamp');await send.click();
  await page.getByRole('button',{name:'Confirm build',exact:true}).click();
  await expect(page.getByText('Table Lamp',{exact:true}).first()).toBeVisible();
  await page.waitForTimeout(1800);
  await page.screenshot({path:info.outputPath('audit-local-lamp.png'),timeout:30000});
  expect(remote).toBe(0);
});


test('generated model editor supports reversible dimensions and part appearance',async({page},info)=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:1440,height:900});
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  await page.getByRole('textbox',{name:'Ask ADVIS'}).fill('build a blue ceramic mug');
  await page.getByRole('button',{name:'Send command'}).click();
  await page.getByRole('button',{name:'Confirm build',exact:true}).click();
  await expect(page.getByText('Ceramic Mug',{exact:true}).first()).toBeVisible();
  await page.getByRole('button',{name:'Edit model',exact:true}).click();
  const panel=page.getByRole('region',{name:'Model editor'});
  await expect(panel).toBeVisible();
  const width=panel.getByLabel('Width (X)',{exact:true});
  const original=Number(await width.inputValue());
  expect(original).toBeGreaterThan(0);
  await width.fill(String(original*1.25));
  await panel.getByRole('button',{name:'Apply dimensions',exact:true}).click();
  await expect.poll(async()=>Number(await width.inputValue())).toBeCloseTo(original*1.25,3);
  await panel.getByRole('button',{name:'Undo edit'}).click();
  await expect.poll(async()=>Number(await width.inputValue())).toBeCloseTo(original,3);
  await panel.getByRole('button',{name:'Redo edit'}).click();
  await expect.poll(async()=>Number(await width.inputValue())).toBeCloseTo(original*1.25,3);
  await panel.getByLabel('Edit target').selectOption('spec_cup_body');
  await panel.getByLabel('Choose color').fill('#e24739');
  await panel.getByRole('button',{name:'Apply part color'}).click();
  await expect(panel.getByLabel('Choose color')).toHaveValue('#e24739');
  await panel.getByRole('button',{name:'Undo edit'}).click();
  await expect(panel.getByLabel('Choose color')).toHaveValue('#376b9b');
  await panel.getByRole('button',{name:'Redo edit'}).click();
  await expect(panel.getByLabel('Choose color')).toHaveValue('#e24739');
  await page.screenshot({path:info.outputPath('audit-model-editor-desktop.png'),timeout:30000});
  await page.setViewportSize({width:390,height:844});
  await expect(panel).toBeVisible();
  await expect.poll(async()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path:info.outputPath('audit-model-editor-mobile.png'),timeout:30000});
  await panel.getByRole('button',{name:'Close model editor'}).click();
  await expect(panel).toHaveCount(0);
  expect(errors).toEqual([]);
});


test('dimension-aware local model generation remains editable', async ({page},info) => {
  test.setTimeout(120000);
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const command=page.getByRole('textbox',{name:'Ask ADVIS'});
  await command.fill('build a blue ceramic mug 12 cm tall');
  await page.getByRole('button',{name:'Send command'}).click();
  await expect(page.getByText('Ceramic Mug',{exact:true}).first()).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
  await page.getByRole('button',{name:'Edit model',exact:true}).click();
  const editor=page.getByRole('region',{name:'Model editor'});
  await expect(editor).toBeVisible();
  await expect.poll(async()=>Number(await editor.getByLabel('Height (Y)',{exact:true}).inputValue())).toBeCloseTo(.12,4);
  await page.screenshot({path:info.outputPath('audit-metric-mug.png'),timeout:30000});
});


test('explicit pipe constraints and surface presets work in the model editor',async({page},info)=>{
  test.setTimeout(120000);
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  let remote=0;
  await page.route(/\/api\/(?:advis|chemistry|generate-structure)(?:\?|$)/,route=>{remote++;return route.abort();});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?mode=workstation');
  await page.getByRole('button', { name: 'Open Quark' }).click();
  const command=page.getByRole('textbox',{name:'Ask ADVIS'});
  const send=page.getByRole('button',{name:'Send command',exact:true});
  await command.fill('build a copper pipe with outer diameter 40 mm, length 200 mm, wall thickness 3 mm');
  await send.click();
  await expect(page.getByText('Hollow Straight Pipe',{exact:true}).first()).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
  await page.getByRole('button',{name:'Edit model',exact:true}).click();
  const panel=page.getByRole('region',{name:'Model editor'});
  await expect(panel).toBeVisible();
  await expect.poll(async()=>Number(await panel.getByLabel('Width (X)',{exact:true}).inputValue())).toBeCloseTo(.04,5);
  await expect.poll(async()=>Number(await panel.getByLabel('Height (Y)',{exact:true}).inputValue())).toBeCloseTo(.2,5);
  await expect(panel.getByLabel('Surface preset',{exact:true})).toHaveValue('copper');
  await panel.getByLabel('Surface preset',{exact:true}).selectOption('plastic');
  await panel.getByRole('button',{name:'Apply surface finish',exact:true}).click();
  await expect(panel.getByLabel('metalness',{exact:true})).toHaveValue('0');
  await panel.getByRole('button',{name:'Undo edit',exact:true}).click();
  await expect(panel.getByLabel('Surface preset',{exact:true})).toHaveValue('copper');
  await page.screenshot({path:info.outputPath('audit-parametric-pipe.png'),timeout:30000});
  await panel.getByRole('button',{name:'Close model editor',exact:true}).click();
  await command.fill('set model height to 25 cm');await send.click();
  await page.getByRole('button',{name:'Edit model',exact:true}).click();
  await expect.poll(async()=>Number(await panel.getByLabel('Height (Y)',{exact:true}).inputValue())).toBeCloseTo(.25,4);
  expect(remote).toBe(0);expect(errors).toEqual([]);
});

test('Quark pages long replies without nested scrolling or losing Send', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/advis', route => route.fulfill({json: {reply: 'Light travels through space. '.repeat(80)}}));
  await page.goto('/?mode=workstation');
  await page.getByRole('button', {name:'Open Quark'}).click();
  const panel = page.locator('.wq-panel');
  const input = panel.getByRole('textbox', {name:'Ask ADVIS'});
  await input.fill('Hello');
  await input.press('Enter');
  const next = panel.getByRole('button', {name:'Next page'});
  await next.click();
  await expect(panel.getByRole('button', {name:'Previous page'})).toBeEnabled();
  for (const [width, height] of [[320,568], [360,640], [640,320], [1280,720]]) {
    await page.setViewportSize({width,height});
    await expect(next).toBeVisible();
    await expect.poll(() => panel.evaluate(node => {
      const send = node.querySelector('.advis-command-send')!.getBoundingClientRect();
      return send.bottom <= node.getBoundingClientRect().bottom && node.scrollHeight <= node.clientHeight + 1 &&
        !Array.from(node.querySelectorAll('*')).some(el => el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY));
    })).toBe(true);
  }
});
