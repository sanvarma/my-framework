import { test as base, type WorkerInfo } from '@playwright/test';
import { DataPool, WorkerDataCursor } from '../utils/DataPool';
import { ConfigManager } from '../config/ConfigManager';

// NOTE: Playwright has a built-in `locale` option (browser locale for emulation).
// We use `appLocale` to avoid the name collision and type conflict.

type TestFixtures = {
  testData: <T>(key: string) => T;
  _autoNav: void;
};

type WorkerFixtures = {
  appLocale: string;
  dataCursor: WorkerDataCursor;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  appLocale: [
    async ({}, use: (r: string) => Promise<void>, workerInfo: WorkerInfo) => {
      const appLocale = workerInfo.project.metadata['appLocale'] as string | undefined;
      if (!appLocale) {
        throw new Error(
          'Project metadata.appLocale is not set — check playwright.config.ts projects.',
        );
      }
      await use(appLocale);
    },
    { scope: 'worker' },
  ],

  dataCursor: [
    async (
      { appLocale },
      use: (r: WorkerDataCursor) => Promise<void>,
      workerInfo: WorkerInfo,
    ) => {
      const env = ConfigManager.getEnv();
      const pool = new DataPool(appLocale, env);
      const workers = workerInfo.config.workers ?? 1;
      const slices: Record<string, unknown[]> = {};
      for (const key of pool.keys()) {
        slices[key] = pool.sliceFor(key, workerInfo.workerIndex, workers);
      }

      await use(new WorkerDataCursor(slices));
    },
    { scope: 'worker' },
  ],

  testData: async ({ dataCursor }, use) => {
    await use(<T>(key: string) => dataCursor.next<T>(key));
  },

  _autoNav: [
    async ({ page, baseURL }, use) => {
      if (baseURL) await page.goto(baseURL);
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
