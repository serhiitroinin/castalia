import { goldenIds, signature as selected, type SignatureVariant } from '@castalia/rulebook';
import type { IconDefinition } from '@castalia/dsl';
import { compileTarget, targetsFor, type CompiledIcon } from '@castalia/compiler';
import { inkDensity } from './density.js';
import { naming, rules, type Issue } from './rules.js';

export * from './rules.js';
export { inkCoverage, inkDensity, type DensityEntry, type InkCoverage } from './density.js';

/** Run every compiled-output rule on one compiled icon. */
export function lintCompiled(c: CompiledIcon): Issue[] {
  const target = `${c.size === 'display' ? 'display' : c.variant === 'solid' ? 'ui-solid' : 'ui'}/${c.signature}`;
  return Object.values(rules).flatMap((rule) => rule(c).map((i) => ({ ...i, target })));
}

/**
 * Lint an icon definition: naming once, then every target in the locked signature
 * (pass more signatures to lint bake-off variants too).
 * Construction errors (thrown by the DSL/compiler) are reported as `parts` issues.
 */
export function lintIcon(def: IconDefinition, signatures: readonly SignatureVariant[] = [selected.selected]): Issue[] {
  const issues: Issue[] = [...naming(def.id)];
  for (const target of targetsFor(def)) {
    for (const sig of signatures) {
      try {
        issues.push(...lintCompiled(compileTarget(def, target, sig)));
      } catch (err) {
        issues.push({
          icon: def.id,
          rule: 'parts',
          severity: 'error',
          message: `${target}/${sig}: ${(err as Error).message}`,
          fix: 'Fix the construction so it compiles.',
          target: `${target}/${sig}`,
        });
      }
    }
  }
  return dedupe(issues);
}

/**
 * Lint a whole icon set: every icon on its own, then set-level rules
 * (ink density against the golden neighbours).
 */
export function lintSet(defs: readonly IconDefinition[], golden: readonly string[] = goldenIds): Issue[] {
  const issues = defs.flatMap((d) => lintIcon(d));
  const entries = [];
  for (const def of defs) {
    try {
      entries.push({ id: def.id, compiled: compileTarget(def, 'ui') });
    } catch {
      /* reported by lintIcon */
    }
  }
  return [...issues, ...inkDensity(entries, golden)];
}

/** Same rule + part + message across signatures collapses into one issue. */
function dedupe(issues: Issue[]): Issue[] {
  const seen = new Map<string, Issue>();
  for (const i of issues) {
    const key = `${i.icon}|${i.part ?? ''}|${i.rule}|${i.message}`;
    if (!seen.has(key)) seen.set(key, i);
  }
  return [...seen.values()];
}

export function formatIssues(issues: readonly Issue[]): string {
  return issues
    .map((i) => `${i.severity === 'error' ? '✗' : '!'} ${i.icon}${i.part ? `/${i.part}` : ''} [${i.rule}]${i.target ? ` (${i.target})` : ''} ${i.message}\n    fix: ${i.fix}`)
    .join('\n');
}
