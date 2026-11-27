import { circle, defineIcon, elementGeometry, geometry as G, part, path, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { pencilAt } from './pencil-off.ts';

/** Pencil scale against pencil.ts, and its shift along its own axis toward the top right (UI units). */
const K = 0.76;
const SHIFT = 3.25;

/**
 * Pencil-circle: the circle-* ring (ink on the circle keyline) with pencil.ts's pencil at 0.76, slid up its axis
 * so the point sits inside and the round end breaks out through the ring's top-right, as square-edit's pencil
 * leaves its box. The ring opens around the pencil with a stroke of air (`clearOf`). At this scale the body keeps
 * a counter at 16 (a pencil small enough to sit wholly inside would not). Bands from 24. No solid.
 */
export default defineIcon({
  id: 'pencil-circle',
  tier: 'standard',
  tags: ['edit', 'edit circle', 'write', 'compose', 'pencil', 'modify'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s, hw, stroke, grid } = ctx;
    const d = SHIFT * Math.SQRT1_2;
    const pencil = pencilAt(ctx, K, [12 + d, 12 - d], 24);
    const ring = clearOf(ctx, [circle(p(12, 12), s(10) - hw)], pencil.slice(0, 1), stroke).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return { ring: part(ring), pencil: part(pencil, { origin: p(12 + d, 12 - d) }) };
  },
});
