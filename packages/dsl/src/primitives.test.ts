import { describe, expect, it } from 'vitest';
import { grids } from '@castalia/rulebook';
import {
  badge,
  circle,
  container,
  createCtx,
  defineIcon,
  elementGeometry,
  geometry as G,
  hairline,
  lens,
  line,
  part,
  parsePath,
  polyline,
  resolveIcon,
  roundedRect,
} from './index.js';

const ui = grids.ui;

describe('primitives', () => {
  it('roundedRect takes per-corner radii clockwise from top-left', () => {
    const r = roundedRect(4, 4, 16, 12, [3, 2, 1, 0]);
    expect(r.closed).toBe(true);
    expect(r.vertices.map((v) => v.r)).toEqual([3, 2, 1, 0]);
    expect(r.vertices.map((v) => [v.x, v.y])).toEqual([
      [4, 4],
      [20, 4],
      [20, 16],
      [4, 16],
    ]);
  });

  it('each rounded 90° corner shortens the perimeter by (2 − π/2)·r', () => {
    const sharp = G.subpathLength(elementGeometry(roundedRect(4, 4, 16, 16, 0), ui)[0]!);
    const round = G.subpathLength(elementGeometry(roundedRect(4, 4, 16, 16, 2), ui)[0]!);
    expect(sharp).toBeCloseTo(64, 6);
    expect(round).toBeCloseTo(64 - 4 * (2 - Math.PI / 2) * 2, 3);
  });

  it('container marks the shape and keeps listed vertices', () => {
    const c = container(polyline([[3, 20], [3, 4], [21, 4]]), { keep: [1] });
    expect(c.container).toBe(true);
    expect(c.keep).toEqual([1]);
  });

  it('lens = overshooting circle + handle with a default meet gap at the rim', () => {
    const [ring, handle] = lens([10, 10], 6, { handle: 4 });
    expect(ring.kind).toBe('circle');
    expect(ring.options.overshoot).toBe(true);
    expect(handle.a[0]).toBeCloseTo(10 + 6 * Math.SQRT1_2);
    expect(handle.b[0]).toBeCloseTo(10 + 10 * Math.SQRT1_2);
    expect(handle.options.gap).toEqual({ at: handle.a, mode: 'meet' });
  });

  it('badge only accepts the closed modifier vocabulary', () => {
    expect(badge('plus').modifier).toBe('plus');
    expect(() => badge('sparkle' as never)).toThrow(/unknown modifier/);
  });

  it('hairline marks weight', () => {
    expect(hairline(line([0, 0], [1, 1])).options.weight).toBe('hairline');
  });
});

describe('geometry', () => {
  it('circle starts at 12 o’clock and runs clockwise', () => {
    const sp = elementGeometry(circle([12, 12], 5), ui)[0]!;
    const start = G.subpathStart(sp);
    expect(start[0]).toBeCloseTo(12);
    expect(start[1]).toBeCloseTo(7);
    expect(G.signedArea(sp)).toBeGreaterThan(0);
    expect(G.subpathLength(sp)).toBeCloseTo(2 * Math.PI * 5);
  });

  it('removeIntervals cuts a gap of the requested length', () => {
    const sp = elementGeometry(line([2, 12], [22, 12]), ui)[0]!;
    const pieces = G.removeIntervals(sp, [[8, 11]]);
    expect(pieces).toHaveLength(2);
    expect(pieces.reduce((a, p) => a + G.subpathLength(p), 0)).toBeCloseTo(17);
  });

  it('parsePath reads lines, cubics and circular arcs', () => {
    const sps = parsePath('M4 12H8V4A4 4 0 0 1 16 4C16 8 20 8 20 12Z');
    expect(sps).toHaveLength(1);
    expect(sps[0]!.closed).toBe(true);
    expect(sps[0]!.segments.map((s) => s.type)).toEqual(['line', 'line', 'arc', 'cubic', 'line']);
  });

  it('fmt prints at most 3 decimals without trailing zeros', () => {
    expect(G.fmt(1.23456)).toBe('1.235');
    expect(G.fmt(2)).toBe('2');
    expect(G.fmt(-0.0001)).toBe('0');
  });
});

describe('defineIcon / ctx', () => {
  it('rejects ids that are not kebab-case letters', () => {
    expect(() => defineIcon({ id: 'Home2', tier: 'lean', parts: () => ({}) })).toThrow();
  });

  it('ctx scales UI units to the Display grid', () => {
    const ctx = createCtx('display', 'outline', 'standard');
    expect(ctx.s(10)).toBe(20);
    expect(ctx.p(3, 4)).toEqual([6, 8]);
    expect(ctx.hw).toBe(ctx.stroke / 2);
  });

  it('resolveIcon keeps part order and origins, rejects bad part names and badges at hairline', () => {
    const icon = defineIcon({
      id: 'thing',
      tier: 'lean',
      parts: ({ p }) => ({ body: line(p(4, 4), p(20, 20)), lid: part(line(p(4, 6), p(20, 6)), { origin: p(4, 6) }) }),
    });
    const r = resolveIcon(icon, 'ui');
    expect(r.parts.map((x) => x.name)).toEqual(['body', 'lid']);
    expect(r.parts[1]!.origin).toEqual([4, 6]);
    const bad = defineIcon({ id: 'thing', tier: 'lean', parts: () => ({ Body: line([4, 4], [20, 20]) }) });
    expect(() => resolveIcon(bad, 'ui')).toThrow();
    const hair = defineIcon({ id: 'thing', tier: 'lean', parts: () => ({ body: hairline(line([4, 4], [20, 20])) }) });
    expect(() => resolveIcon(hair, 'display')).toThrow();
  });
});
