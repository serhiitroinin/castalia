import { describe, expect, it } from 'vitest';
import { defineIcon, roundedRect } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import { compileIcon, compileTarget, emitIcon, snapPlan, snapWarp, targetsFor } from './index.js';

const icons = Object.values(samples);
const box = (w: number, r: number) =>
  defineIcon({ id: 'box', tier: 'lean', parts: () => ({ body: roundedRect(12 - w / 2, 12 - w / 2, w, w, r) }) });
const paths = (svg: string) => svg.split('\n').filter((l) => l.startsWith('<path'));
const strokeOf = (svg: string) => Number(/stroke-width="([^"]+)"/.exec(svg)![1]);

describe('seed snapshots', () => {
  for (const def of icons) {
    for (const target of targetsFor(def)) {
      it(`${def.id} ${target}`, () => {
        expect(compileTarget(def, target).svg).toMatchSnapshot();
      });
    }
  }
});

describe('defaults and targets', () => {
  it('compiles the 24px drawing unless told otherwise', () => {
    const c = compileIcon(samples.mail);
    expect(c.px).toBe(24);
    expect(compileIcon(samples.mail, { size: 'display' }).px).toBeNull();
  });

  it('one physical 1.5px stroke at 16/20/24, 2.5px at display', () => {
    expect(strokeOf(compileTarget(samples.mail, 'ui-16').svg)).toBe(2.25);
    expect(strokeOf(compileTarget(samples.mail, 'ui-20').svg)).toBe(1.8);
    expect(strokeOf(compileTarget(samples.mail, 'ui').svg)).toBe(1.5);
    expect(strokeOf(compileTarget(samples.mail, 'display').svg)).toBe(2.5);
  });

  it('emits a drawing per size, solids only for icons that have one, motion for 24 and display', () => {
    expect(emitIcon(samples.bell).map((f) => f.path).sort()).toEqual([
      'display/bell.svg',
      'motion/bell.display.motion.json',
      'motion/bell.motion.json',
      'ui-16/bell.svg',
      'ui-20/bell.svg',
      'ui-solid-16/bell.svg',
      'ui-solid-20/bell.svg',
      'ui-solid/bell.svg',
      'ui/bell.svg',
    ]);
    expect(targetsFor(samples.arrowRight)).toEqual(['ui', 'ui-20', 'ui-16', 'display']);
  });

  it('svg ids are unique per drawing', () => {
    const ids = icons.flatMap((d) => targetsFor(d).map((t) => /id="([^"]+)"/.exec(compileTarget(d, t).svg)?.[1])).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
    // compiles every target of every icon, so it grows with the set
  }, 120_000);
});

describe('squircle corners', () => {
  it('reach along each edge, handles 0.8 of the way to the corner', () => {
    const { svg } = compileIcon(box(18, 5), { snap: false });
    // Top-right corner of the 3..21 square: tangent points (16, 3) and (21, 8).
    expect(svg).toContain('L16 3C20 3 21 4 21 8');
  });

  it('the reach clamps to 45% of a short edge', () => {
    const { svg } = compileIcon(box(6, 5), { snap: false });
    // 9..15 square: reach 2.7, so tangent points (12.3, 9) and (15, 11.7).
    expect(svg).toContain('L12.3 9C14.46 9 15 9.54 15 11.7');
  });
});

describe('pixel snapping', () => {
  it('puts anchors on k/2 + 0.25 px, at most a quarter pixel away', () => {
    for (const px of [16, 20, 24]) {
      const sc = px / 24;
      for (const a of snapPlan([2.5, 3, 7.3, 12, 20.5], sc)) {
        const t = a.to * sc;
        expect(Math.abs(((t - 0.25) / 0.5) % 1)).toBeLessThan(1e-9);
        expect(Math.abs(a.to - a.from) * sc).toBeLessThanOrEqual(0.25 + 1e-9);
      }
    }
  });

  it('clusters near-equal anchors and never merges distinct ones', () => {
    const A = snapPlan([4, 4.05, 4.3], 1);
    expect(A).toHaveLength(2);
    expect(A[1]!.to).toBeGreaterThan(A[0]!.to);
  });

  it('warps other coordinates linearly between anchors', () => {
    const A = [
      { from: 2, to: 2.25 },
      { from: 6, to: 5.75 },
    ];
    expect(snapWarp(4, A)).toBeCloseTo(4);
    expect(snapWarp(1, A)).toBeCloseTo(1.25);
    expect(snapWarp(7, A)).toBeCloseTo(6.75);
  });

  it('display and snap: false are left unsnapped', () => {
    expect(compileIcon(box(18, 5), { snap: false }).svg).toContain('M8 3');
    expect(compileIcon(box(18, 5)).svg).toContain('M8.25 3.25');
  });
});

describe('details by size', () => {
  it('drops details below their min size', () => {
    expect(paths(compileTarget(samples.file, 'ui').svg)).toHaveLength(5);
    expect(paths(compileTarget(samples.file, 'ui-20').svg)).toHaveLength(3);
    expect(paths(compileTarget(samples.file, 'ui-16').svg)).toHaveLength(2);
    expect(paths(compileTarget(samples.file, 'display').svg)).toHaveLength(5);
  });
});

describe('solid', () => {
  it('fills the container and cuts knocked details out through a mask', () => {
    const { svg } = compileTarget(samples.mail, 'ui-solid');
    expect(svg).toContain('<mask id="castalia-mail-solid-knock"');
    expect(svg).toMatch(/fill="currentColor" mask="url\(#castalia-mail-solid-knock\)"/);
    // The flap is only in the mask, not drawn as ink.
    expect(svg.split('</defs>')[1]).not.toContain('a1.9');
    expect(compileTarget(samples.mail, 'ui').svg).not.toContain('<mask');
  });

  it('parts outside the container stay lines', () => {
    const { svg } = compileTarget(samples.calendar, 'ui-solid');
    const rings = svg.split('data-part="rings"')[1]!.split('</g>')[0]!;
    expect(rings).not.toContain('fill=');
  });

  it('round holes are even-odd discs; the outline strokes only the outer contour', () => {
    const p = paths(compileTarget(samples.gear, 'ui-solid').svg);
    expect(p).toHaveLength(2);
    expect(p[0]).toContain('fill-rule="evenodd"');
    expect(p[1]!.match(/M/g)).toHaveLength(1);
  });

  it('search keeps the lens hollow and doubles the handle', () => {
    const { svg } = compileTarget(samples.search, 'ui-solid');
    expect(svg).not.toContain('fill="currentColor"');
    expect(svg).toContain('stroke-width="3"');
  });

  it('is deterministic', () => {
    expect(compileTarget(samples.heart, 'ui-solid-16').svg).toBe(compileTarget(samples.heart, 'ui-solid-16').svg);
  });
});
