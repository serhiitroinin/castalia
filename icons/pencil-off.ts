import { defineIcon, elementGeometry, geometry as G, line, parsePath, part, path, type Ctx, type Element, type ElementOptions, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';

/** pencil.ts's drawing (it exports none), upright and pointing left: body with round end and point, two bands. */
export const PENCIL_BODY = 'M7.4 8.84H18.04a3.16 3.16 0 0 1 0 6.32H7.4L2.69 12.69a.8.8 0 0 1 0-1.38Z';
export const PENCIL_BANDS = ['M7.4 8.84v6.32', 'M15.16 8.84v6.32'] as const;

/**
 * Path data authored in UI units (upright, about the canvas centre) turned by `rotate`° (clockwise on screen),
 * scaled by `k` about the centre and moved so the centre lands on `at`, then scaled to the target's units.
 */
export function placed({ s }: Ctx, d: string, { rotate = -45, k = 1, at = [12, 12] }: { rotate?: number; k?: number; at?: Vec } = {}, options: ElementOptions = {}): Element {
  const a = (rotate * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const f = ([x, y]: Vec): Vec => {
    const [dx, dy] = [x - 12, y - 12];
    return [s(at[0] + k * (dx * cos - dy * sin)), s(at[1] + k * (dx * sin + dy * cos))];
  };
  return path(G.subpathsToD(parsePath(d).map((sp) => G.mapSubpath(sp, f))), options);
}

/** pencil.ts's pencil at `k` and `at` (45°, point bottom left): the body (filled in solid) and, from `min`, its bands. */
export function pencilAt(ctx: Ctx, k = 1, at: Vec = [12, 12], bands: 16 | 20 | 24 | null = 20): Element[] {
  const body = placed(ctx, PENCIL_BODY, { k, at }, { fill: true });
  return bands === null ? [body] : [body, ...PENCIL_BANDS.map((d) => placed(ctx, d, { k, at }, { knock: true, min: bands }))];
}

/**
 * Pencil-off: the pencil exactly as drawn (45°, point bottom left), crossed by the `off` slash (full diagonal,
 * the line of `badge('off')`), which meets the body square across its middle. Outline: the body is cut back around the slash with the badge gap (`clearOf`, as headset-off); pieces under two strokes are
 * dropped. The bands are left out in both styles: they run parallel to the slash, too close to it. Solid: as eye-off, the pencil fills and the slash is drawn over it on a heavy (2×) knock, clearing
 * half a stroke either side.
 */
export default defineIcon({
  id: 'pencil-off',
  tier: 'standard',
  tags: ['edit off', 'read only', 'locked', 'no editing', 'disabled', 'slash'],
  category: 'text-editing',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    // The bands run parallel to the slash, too close to it (and its knock) to keep in either style.
    const [body] = pencilAt(ctx, 1, [12, 12], null) as [Element];
    if (solid) {
      return {
        pencil: part([body], { origin: p(12, 12) }),
        off: part([slash, line([a, a], [b, b], { knock: true, weight: 'heavy' })]),
      };
    }
    const kept = clearOf(ctx, [body], [slash]).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
    });
    return { pencil: part(kept, { origin: p(12, 12) }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
