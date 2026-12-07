// Run against an already-built dist, never a dev server or a hosted deployment.
// Build with the same base first; see docs/advis-learning-first/DESKTOP_VALIDATION.md.
import { defineConfig } from '@playwright/test';
import standard from './playwright.config';

const base = process.env.ADVIS_PREVIEW_BASE ?? '/ADVIS-NCSC/';
if (base !== '/' && base !== '/ADVIS-NCSC/') {
  throw new Error('ADVIS_PREVIEW_BASE must be / or /ADVIS-NCSC/.');
}
const url = 'http://127.0.0.1:4179' + base;

export default defineConfig({
  ...standard,
  testMatch: 'junior-classroom-desktop.spec.ts',
  workers: 1,
  use: { ...standard.use, baseURL: url },
  webServer: {
    command: 'npx --no-install vite preview --host 127.0.0.1 --port 4179 --strictPort --base ' + base,
    url,
    reuseExistingServer: false,
  },
});
