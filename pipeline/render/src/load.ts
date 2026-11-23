import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { IconDefinition } from '@castalia/dsl';
import { glob } from './paths.js';

export interface LoadedIcon {
  readonly file: string;
  readonly def: IconDefinition;
}

/** Skipped: the barrel, tests, declarations and `_`-prefixed helper modules (shared recipes). */
const SKIP = /(^index\.ts$|^_|\.test\.ts$|\.d\.ts$)/;

const isIcon = (x: unknown): x is IconDefinition =>
  typeof x === 'object' && x !== null && typeof (x as IconDefinition).id === 'string' && typeof (x as IconDefinition).parts === 'function';

/**
 * Import icon modules matching a glob. Each file's default export is an icon.
 * `fresh` busts the ESM cache so watch mode sees edits.
 */
export async function loadIcons(pattern: string, fresh = false): Promise<LoadedIcon[]> {
  const files = glob(pattern).filter((f) => !SKIP.test(basename(f)));
  const out: LoadedIcon[] = [];
  for (const file of files) {
    const url = pathToFileURL(file).href + (fresh ? `?t=${Date.now()}` : '');
    const mod = (await import(url)) as { default?: unknown };
    if (!isIcon(mod.default)) throw new Error(`${file}: default export is not a defineIcon() result`);
    out.push({ file, def: mod.default });
  }
  return out;
}
