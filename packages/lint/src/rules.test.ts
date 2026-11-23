import { describe, expect, it } from 'vitest';
import { circle, container, defineIcon, line, polygon, roundedRect, type PartsInput } from '@castalia/dsl';
import { compileIcon } from '@castalia/compiler';
import * as samples from '../../../icons/index.ts';
import { detailBudget, liveArea, lintIcon, minGap, naming, precision, radiusScale, strokeWidths } from './index.js';

const icon = (parts: PartsInput, tier: 'lean' | 'standard' | 'rich' = 'standard') =>
  compileIcon(defineIcon({ id: 'probe', tier, parts: () => parts }), { signature: 'control' });

describe('rules', () => {
  it('live-area counts stroke extents', () => {
    expect(liveArea(icon({ body: line([2.875, 12], [21.125, 12]) }))).toEqual([]);
    const [issue] = liveArea(icon({ body: line([2, 12], [22, 12]) }));
    expect(issue).toMatchObject({ icon: 'probe', part: 'body', rule: 'live-area' });
    expect(issue!.fix).toMatch(/half a stroke/);
  });

  it('live-area counts mitre tips of sharpened corners', () => {
    const spike = defineIcon({
      id: 'probe',
      tier: 'lean',
      parts: () => ({ body: container(polygon([[3, 3], [21, 3], [3, 21]])) }),
    });
    expect(liveArea(compileIcon(spike, { signature: 'control' }))).toEqual([]);
    expect(liveArea(compileIcon(spike, { signature: 'corner' })).length).toBeGreaterThan(0);
  });

  it('stroke-width only allows tokens', () => {
    const c = icon({ body: line([4, 12], [20, 12]) });
    expect(strokeWidths(c)).toEqual([]);
    expect(strokeWidths({ ...c, svg: c.svg.replace('stroke-width="1.75"', 'stroke-width="2"') })[0]?.rule).toBe('stroke-width');
  });

  it('radius-scale rejects off-scale radii', () => {
    expect(radiusScale(icon({ body: roundedRect(4, 4, 16, 16, 2) }))).toEqual([]);
    const issues = radiusScale(icon({ body: roundedRect(4, 4, 16, 16, 2.5) }));
    expect(issues).toHaveLength(4);
    expect(issues[0]!.message).toMatch(/2\.5/);
  });

  it('min-gap flags parallel strokes closer than the token', () => {
    expect(minGap(icon({ a: line([4, 10], [20, 10]), b: line([4, 13.25], [20, 13.25]) }))).toEqual([]);
    const [issue] = minGap(icon({ a: line([4, 10], [20, 10]), b: line([4, 12.5], [20, 12.5]) }));
    expect(issue).toMatchObject({ rule: 'min-gap', part: 'a+b' });
  });

  it('detail-budget counts elements per tier', () => {
    const many = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`p${'abcde'[i]}`, circle([12, 12], 1 + i * 1.6)]));
    expect(detailBudget(icon(many, 'lean'))).toHaveLength(1);
    expect(detailBudget(icon(many, 'standard'))).toEqual([]);
  });

  it('precision flags more than 3 decimals', () => {
    const c = icon({ body: line([4, 12], [20, 12]) });
    expect(precision(c)).toEqual([]);
    expect(precision({ ...c, svg: c.svg.replace('M4 12', 'M4.12345 12') })).toHaveLength(1);
  });
});

describe('naming', () => {
  it.each([
    ['bell', 0],
    ['bell-off', 0],
    ['arrow-up', 0],
    ['file-plus', 0],
    ['add-user', 1],
    ['plus-file', 1],
    ['home-outline', 1],
    ['user-x-circle', 1],
    ['file2', 2],
  ])('%s → %i issues', (id, n) => {
    expect(naming(id)).toHaveLength(n);
  });

  it('suggests the modifier for verbs', () => {
    expect(naming('delete-file')[0]!.fix).toMatch(/-x/);
  });
});

describe('samples', () => {
  it.each(Object.values(samples).map((d) => [d.id, d] as const))('%s is lint clean in every target × signature', (_id, def) => {
    expect(lintIcon(def)).toEqual([]);
  });
});
