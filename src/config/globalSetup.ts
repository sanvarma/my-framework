import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from './ConfigManager';

export default async function globalSetup(): Promise<void> {
  const env = ConfigManager.getEnv();
  const locales = (process.env.LOCALES ?? 'en-gb')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const workers = parseInt(process.env.WORKERS ?? '4', 10);

  const errors: string[] = [];

  for (const locale of locales) {
    // 1. Base URL env var is set
    const urlKey = `BASE_URL_${locale.toUpperCase().replace(/-/g, '_')}`;
    if (!process.env[urlKey]) {
      errors.push(`[${locale}] Missing env var ${urlKey}`);
    }

    // 2. Data file exists
    const dataFile = path.resolve(__dirname, `../data/${env}/${locale}.json`);
    if (!fs.existsSync(dataFile)) {
      errors.push(`[${locale}] Missing data file: src/data/${env}/${locale}.json`);
      continue;
    }

    // 3. Every key has enough rows to cover all workers (at least 1 row per worker)
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf-8')) as Record<string, unknown[]>;
    for (const [key, rows] of Object.entries(data)) {
      if (rows.length < workers) {
        errors.push(
          `[${locale}] key '${key}': ${rows.length} row(s) for ${workers} worker(s) — ` +
            `add ${workers - rows.length} more row(s) to src/data/${env}/${locale}.json or reduce WORKERS`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error('\nPre-run validation failed:\n');
    for (const e of errors) console.error(`  ${e}`);
    console.error('');
    throw new Error(`${errors.length} configuration error(s) found. Fix them before running tests.`);
  }

  console.log(`Pre-run validation passed — ${locales.length} locale(s), ${workers} worker(s)\n`);
}
