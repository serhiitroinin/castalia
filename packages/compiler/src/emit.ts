import { signature as selected, type SignatureVariant } from '@castalia/rulebook';
import type { IconDefinition } from '@castalia/dsl';
import { compileIcon } from './compile.js';
import type { CompiledIcon } from './types.js';

/** Output targets under `build/`. */
export type Target = 'ui' | 'ui-solid' | 'display';

export interface EmittedFile {
  /** Path relative to the build root, e.g. `ui/bell.svg`. */
  readonly path: string;
  readonly contents: string;
  readonly compiled?: CompiledIcon;
}

export function targetsFor(def: IconDefinition): Target[] {
  return def.solid ? ['ui', 'ui-solid', 'display'] : ['ui', 'display'];
}

/** Compile one target. `signature` defaults to the rulebook's locked signature. */
export function compileTarget(
  def: IconDefinition,
  target: Target,
  signature: SignatureVariant = selected.selected,
): CompiledIcon {
  return compileIcon(def, {
    size: target === 'display' ? 'display' : 'ui',
    variant: target === 'ui-solid' ? 'solid' : 'outline',
    signature,
  });
}

/**
 * Every canonical file an icon contributes to `build/` (locked signature only):
 * `ui/<id>.svg`, `ui-solid/<id>.svg` (solid icons), `display/<id>.svg`,
 * and `motion/<id>.motion.json` (UI spec) + `motion/<id>.display.motion.json` for animated icons.
 */
export function emitIcon(def: IconDefinition): EmittedFile[] {
  const files: EmittedFile[] = [];
  for (const target of targetsFor(def)) {
    const compiled = compileTarget(def, target);
    files.push({ path: `${target}/${def.id}.svg`, contents: compiled.svg, compiled });
    if (compiled.motion && target !== 'ui-solid') {
      const name = target === 'display' ? `${def.id}.display.motion.json` : `${def.id}.motion.json`;
      files.push({ path: `motion/${name}`, contents: JSON.stringify(compiled.motion, null, 2) + '\n' });
    }
  }
  return files;
}
