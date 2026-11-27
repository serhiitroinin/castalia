import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { placed } from './pencil-off.ts';

const q = (v: number) => Math.round(v * 1e4) / 1e4;

/**
 * A ballpoint pen lying flat, pointing left (UI units, centrelines on y 12): a slim barrel 4.8 across (y 9.6–14.4)
 * with a flat, softly rounded cap end (reach 1.2) at x 22.5, a short cone from x 6 to a small round point at x 1.75.
 * Slimmer and longer than the pencil, with no bands.
 */
export const PEN_BODY = 'M6 9.6H21.3A1.2 1.2 0 0 1 22.5 10.8V13.2A1.2 1.2 0 0 1 21.3 14.4H6L2.2 12.5A.55.55 0 0 1 2.2 11.5Z';

/**
 * The pocket clip (from 20): it rises from the cap end, in line with it, and runs back along the barrel's top side,
 * two strokes (plus a quarter for snapping) clear of it, to x 19.
 */
const clipD = ({ stroke, s }: Ctx): string => {
  const y = q(9.6 - (2 * stroke) / s(1) - 0.25);
  return `M22.5 10.8V${q(y + 1.2)}A1.2 1.2 0 0 0 21.3 ${y}H19`;
};

/** Where the slash crosses the pen (authored x): near the cap, so the point and most of the barrel stay whole. */
const CROSS = 15;

/**
 * Pen-off: the pen at 45° (point bottom left, clip on the upper side from 20) crossed by the family's full-diagonal
 * `off` slash near its cap end: the point and barrel lie below the slash, the cap and clip above it. The pen is cut
 * back around the slash with the badge gap (`clearOf`, as pencil-off); pieces under two strokes are dropped. It is
 * slid along the slash until it sits centred in the live area. No solid.
 */
export default defineIcon({
  id: 'pen-off',
  tier: 'standard',
  tags: ['edit off', 'read only', 'no editing', 'disabled', 'ballpoint', 'slash'],
  category: 'text-editing',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const off = Math.SQRT1_2 * (CROSS - 12);
    const build = (m: number): Element[] => {
      const at: [number, number] = [m - off, m + off];
      return [placed(ctx, PEN_BODY, { at }), placed(ctx, clipD(ctx), { at }, { min: 20 })];
    };
    const bounds = G.subpathBounds(build(12).flatMap((el) => elementGeometry(el, grid)));
    const m = 12 + (grid.viewBox - Math.min(bounds.minX, bounds.minY) - Math.max(bounds.maxX, bounds.maxY)) / 2 / s(1);
    const kept = clearOf(ctx, build(m), [slash]).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps), el.options)] : [];
    });
    return { pen: part(kept, { origin: p(12, 12) }), off: part([slash]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
