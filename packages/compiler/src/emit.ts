import { signatureVariants, type SignatureVariant } from '@castalia/rulebook';
import type { IconDefinition } from '@castalia/dsl';
import { compileIcon } from './compile.js';
import type { CompiledIcon } from './types.js';

/** Output targets under `build/`. */
export type Target = 'ui' | 'ui-solid' | 'display';

export interface EmittedFile {
  /** Path relative to the build root, e.g. `ui/corner/bell.svg`. */
  readonly path: string;
  readonly contents: string;
  readonly compiled?: CompiledIcon;
}

export function targetsFor(def: IconDefinition): Target[] {
  return def.solid ? ['ui', 'ui-solid', 'display'] : ['ui', 'display'];
}

export function compileTarget(def: IconDefinition, target: Target, signature: SignatureVariant): CompiledIcon {
  return compileIcon(def, {
    size: target === 'display' ? 'display' : 'ui',
    variant: target === 'ui-solid' ? 'solid' : 'outline',
    signature,
  });
}

/**
 * Every file an icon contributes to `build/`:
 * `<target>/<signature>/<id>.svg` (+ `<id>.motion.json` for outline targets of animated icons).
 */
export function emitIcon(
  def: IconDefinition,
  signatures: readonly SignatureVariant[] = signatureVariants,
): EmittedFile[] {
  const files: EmittedFile[] = [];
  for (const target of targetsFor(def)) {
    for (const sig of signatures) {
      const compiled = compileTarget(def, target, sig);
      files.push({ path: `${target}/${sig}/${def.id}.svg`, contents: compiled.svg, compiled });
      if (compiled.motion && target !== 'ui-solid') {
        files.push({ path: `${target}/${sig}/${def.id}.motion.json`, contents: JSON.stringify(compiled.motion, null, 2) + '\n' });
      }
    }
  }
  return files;
}
