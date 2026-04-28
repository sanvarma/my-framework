import * as fs from 'fs';
import * as path from 'path';

export class DataPool {
  private readonly data: Record<string, unknown[]>;

  constructor(locale: string, env: string) {
    const filePath = path.resolve(__dirname, `../data/${env}/${locale}.json`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Data file not found: ${filePath}`);
    }
    this.data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, unknown[]>;
  }

  keys(): string[] {
    return Object.keys(this.data);
  }

  sliceFor<T>(key: string, workerIndex: number, totalWorkers: number): T[] {
    const all = (this.data[key] ?? []) as T[];
    return all.filter((_, i) => i % totalWorkers === workerIndex);
  }
}

export class WorkerDataCursor {
  private readonly cursors = new Map<string, number>();

  constructor(private readonly slices: Record<string, unknown[]>) {}

  next<T>(key: string): T {
    const slice = this.slices[key];
    if (!slice || slice.length === 0) {
      throw new Error(
        `No data for key '${key}' in this worker's slice. ` +
          `Add more rows to the data file or reduce parallelism.`,
      );
    }
    const idx = this.cursors.get(key) ?? 0;
    if (idx >= slice.length) {
      throw new Error(
        `Data exhausted for key '${key}' (slice has ${slice.length} row(s)). ` +
          `Add more rows to the data file or reduce parallelism.`,
      );
    }
    this.cursors.set(key, idx + 1);
    return slice[idx] as T;
  }
}
