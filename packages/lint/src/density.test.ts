import { describe, expect, it } from 'vitest';
import { defineIcon, line, type PartsInput } from '@castalia/dsl';
import { compileIcon, compileTarget } from '@castalia/compiler';
import { goldenIds } from '@castalia/rulebook';
import * as samples from '../../../icons/index.ts';
import { inkCoverage, inkDensity } from './density.js';

const probe = (id: string, parts: PartsInput) => compileIcon(defineIcon({ id, tier: 'standard', parts: () => parts }), { snap: false });

describe('ink density', () => {
  it('measures a stroked line as its capsule area', () => {
    // 10 long, 1.5 wide, round caps: 10 * 1.5 + π * 0.75² ≈ 16.8 of 576.
    // Nudged off the 0.1 sampling lattice: edges exactly on sample centres would count an extra row.
    const c = inkCoverage(probe('bar', { bar: line([7.02, 12.02], [17.02, 12.02]) }));
    const area = 10 * 1.5 + Math.PI * 0.75 ** 2;
    expect(Math.abs(c.density * 576 - area) / area).toBeLessThan(0.05);
    expect(c.bbox.minX).toBeCloseTo(6.27, 1);
    expect(c.bbox.maxX).toBeCloseTo(17.77, 1);
  });

  it('counts fills minus holes for solid compiles', () => {
    const outline = inkCoverage(compileTarget(samples.gear, 'ui')).density;
    const solid = inkCoverage(compileTarget(samples.gear, 'ui-solid')).density;
    expect(solid).toBeGreaterThan(outline * 1.5);
    expect(solid).toBeLessThan(0.3 * Math.PI * 1.1);
  });

  it('is quiet for the golden set and flags a busy outlier', () => {
    // The golden set is the curated reference list, not every shipped sample: new icons must not shift its medians.
    const golden = Object.values(samples).filter((d) => (goldenIds as readonly string[]).includes(d.id));
    const entries = golden.map((d) => ({ id: d.id, compiled: compileTarget(d, 'ui') }));
    const ids = entries.map((e) => e.id);
    // Lean glyphs (check, plus, chevron) are light by nature; for them the density warning is advisory.
    const lean = new Set(golden.filter((d) => d.tier === 'lean').map((d) => d.id));
    expect(inkDensity(entries, ids).filter((i) => !lean.has(i.icon))).toEqual([]);
    const busy = probe(
      'busy',
      Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`row-${'abcdefghi'[i]}`, line([3.75, 3.75 + i * 2], [20.25, 3.75 + i * 2])])),
    );
    const issues = inkDensity([...entries, { id: 'busy', compiled: busy }], ids).filter((i) => !lean.has(i.icon));
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ icon: 'busy', rule: 'ink-density', severity: 'warning' });
    // compiles every sample, so it grows with the set
  }, 120_000);
});
