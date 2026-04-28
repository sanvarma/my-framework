import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

export class ConfigManager {
  private static currentEnv = 'qa';

  /**
   * Load order (later entries win, CLI env vars win over everything):
   *   1. .env          — root defaults, always loaded, committed to source control
   *   2. env/<env>.env — environment-specific overrides
   *   3. CLI env vars  — already in process.env, never overwritten
   */
  static load(env: string): void {
    const rootEnv  = path.resolve(__dirname, 'env/.env');
    const envFile  = path.resolve(__dirname, `env/${env}.env`);

    const parse = (filePath: string): Record<string, string> =>
      fs.existsSync(filePath)
        ? dotenv.parse(fs.readFileSync(filePath, 'utf-8'))
        : {};

    const merged = { ...parse(rootEnv), ...parse(envFile) };

    for (const [k, v] of Object.entries(merged)) {
      if (!(k in process.env)) process.env[k] = v;
    }

    ConfigManager.currentEnv = env;
  }

  static getEnv(): string {
    return ConfigManager.currentEnv;
  }

  /**
   * Locale → env var key: 'en-gb' → 'BASE_URL_EN_GB'
   */
  static getBaseUrl(locale: string): string {
    const key = `BASE_URL_${locale.toUpperCase().replace(/-/g, '_')}`;
    const val = process.env[key];
    if (!val) {
      throw new Error(
        `Missing env var ${key} — add it to .env or src/config/env/${ConfigManager.currentEnv}.env`,
      );
    }
    return val;
  }

  static getApiBaseUrl(locale: string): string {
    const key = `BASE_API_URL_${locale.toUpperCase().replace(/-/g, '_')}`;
    const val = process.env[key];
    if (!val) {
      throw new Error(
        `Missing env var ${key} — add it to .env or src/config/env/${ConfigManager.currentEnv}.env`,
      );
    }
    return val;
  }

  static get(key: string, fallback?: string): string {
    const val = process.env[key] ?? fallback;
    if (val === undefined) throw new Error(`Missing env var ${key}`);
    return val;
  }
}
