import type { PixelSize } from '@castalia/rulebook';
import type { IconDefinition } from '@castalia/dsl';
import { compileIcon } from './compile.js';
import type { CompiledIcon } from './types.js';

/**
 * Output targets under `build/`. `ui` / `ui-solid` are the 24px drawings; `-20` / `-16` are the
 * smaller drawings (own stroke, fewer details, own pixel snapping); `display` is the 48 drawing.
 */
export type Target = 'ui' | 'ui-20' | 'ui-16' | 'ui-solid' | 'ui-solid-20' | 'ui-solid-16' | 'display';

export const targets: readonly Target[] = ['ui', 'ui-20', 'ui-16', 'ui-solid', 'ui-solid-20', 'ui-solid-16', 'display'];

export interface EmittedFile {
  /** Path relative to the build root, e.g. `ui/bell.svg`. */
  readonly path: string;
  readonly contents: string;
  readonly compiled?: CompiledIcon;
}

const isSolid = (t: Target): boolean => t.startsWith('ui-solid');

/** The UI pixel size a target draws for (null for Display). */
export function targetPx(t: Target): PixelSize | null {
  if (t === 'display') return null;
  return t.endsWith('-16') ? 16 : t.endsWith('-20') ? 20 : 24;
}

export function targetsFor(def: IconDefinition): Target[] {
  return targets.filter((t) => def.solid || !isSolid(t));
}

/** Compile one target. */
export function compileTarget(def: IconDefinition, target: Target): CompiledIcon {
  const px = targetPx(target);
  return compileIcon(def, {
    size: target === 'display' ? 'display' : 'ui',
    variant: isSolid(target) ? 'solid' : 'outline',
    ...(px ? { px } : {}),
  });
}

/**
 * Every canonical file an icon contributes to `build/` one SVG per target,
 * plus `motion/<id>.motion.json` (24 drawing) and `motion/<id>.display.motion.json` for animated icons.
 */
export function emitIcon(def: IconDefinition): EmittedFile[] {
  const files: EmittedFile[] = [];
  for (const target of targetsFor(def)) {
    const compiled = compileTarget(def, target);
    files.push({ path: `${target}/${def.id}.svg`, contents: compiled.svg, compiled });
    if (compiled.motion && (target === 'ui' || target === 'display')) {
      const name = target === 'display' ? `${def.id}.display.motion.json` : `${def.id}.motion.json`;
      files.push({ path: `motion/${name}`, contents: JSON.stringify(compiled.motion, null, 2) + '\n' });
    }
  }
  return files;
}
