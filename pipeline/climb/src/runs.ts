import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { repoRoot } from '@castalia/render';

export const climbDir = (): string => join(repoRoot(), 'pipeline', 'climb');
export const runsDir = (): string => process.env.CASTALIA_CLIMB_RUNS ?? join(climbDir(), '.runs');
export const refsCacheDir = (): string => process.env.CASTALIA_CLIMB_REFS ?? join(climbDir(), '.cache', 'refs');

export const batchDir = (batch: string): string => {
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(batch)) throw new Error(`batch name "${batch}": use letters, digits, . _ -`);
  return join(runsDir(), batch);
};
export const roundName = (n: number): string => `round-${String(n).padStart(2, '0')}`;
export const roundDir = (batch: string, n: number): string => join(batchDir(batch), roundName(n));

export const write = (file: string, data: string | Buffer): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};
export const writeJson = (file: string, data: unknown): void => write(file, JSON.stringify(data, null, 2) + '\n');
export const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;
export const readJsonIf = <T>(file: string): T | null => (existsSync(file) ? readJson<T>(file) : null);

/** Round numbers that exist for a batch, ascending. */
export function rounds(batch: string): number[] {
  const dir = batchDir(batch);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((n) => /^round-(\d+)$/.exec(n)?.[1])
    .filter((n): n is string => !!n)
    .map(Number)
    .sort((a, b) => a - b);
}

export const latestRound = (batch: string): number | null => rounds(batch).at(-1) ?? null;

export interface BatchFile {
  readonly name: string;
  readonly icons: readonly string[];
  readonly files: Readonly<Record<string, string>>;
  readonly created: string;
}
