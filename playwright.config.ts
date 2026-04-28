import { defineConfig, type PlaywrightTestProject } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from './src/config/ConfigManager';

const env = process.env.TEST_ENV ?? 'qa';
ConfigManager.load(env);

const locales = (process.env.LOCALES ?? 'en-gb')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const multiLocale = locales.length > 1;
const workerCount = process.env.WORKERS
  ? parseInt(process.env.WORKERS, 10)
  : multiLocale
    ? Math.min(locales.length * 2, 8)
    : 4;

const projects: PlaywrightTestProject[] = [];

for (const locale of locales) {
  const baseURL    = ConfigManager.getBaseUrl(locale);
  const apiBaseURL = ConfigManager.getApiBaseUrl(locale);
  const specificDir    = path.resolve(__dirname, `tests/locales/${locale}`);
  const apiSpecificDir = path.resolve(__dirname, `tests/api/locales/${locale}`);

  // UI projects
  projects.push({
    name: `${locale}-generic`,
    testDir: './tests/generic',
    use: { baseURL },
    metadata: { appLocale: locale },
    grepInvert: new RegExp(`@skip-${locale}`),
  });

  if (fs.existsSync(specificDir)) {
    projects.push({
      name: `${locale}-specific`,
      testDir: `./tests/locales/${locale}`,
      use: { baseURL },
      metadata: { appLocale: locale },
    });
  }

  // API projects — no browser; baseURL points to the API origin
  projects.push({
    name: `${locale}-api`,
    testDir: './tests/api/generic',
    use: { baseURL: apiBaseURL },
    metadata: { appLocale: locale },
    grepInvert: new RegExp(`@skip-${locale}`),
  });

  if (fs.existsSync(apiSpecificDir)) {
    projects.push({
      name: `${locale}-api-specific`,
      testDir: `./tests/api/locales/${locale}`,
      use: { baseURL: apiBaseURL },
      metadata: { appLocale: locale },
    });
  }
}

export default defineConfig({
  globalSetup: './src/config/globalSetup',
  fullyParallel: multiLocale,
  workers: workerCount,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'results.json' }],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects,
});
