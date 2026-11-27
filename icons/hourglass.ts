import { defineIcon, line, part, path, polygon, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { pulse } from './_motion.ts';
import { strokeK } from './clock.ts';

/**
 * Hourglass geometry (UI units, centrelines): top and bottom bars x 5–19 on the live area's edges, the glass
 * x 7.25–16.75 between them, its sides straight for 4 units off each bar then bending (reach 2) into the
 * waist at y 12. The neck's half-width is one stroke, so its counter stays a stroke wide at every size.
 */
export const HG = { barL: 5, barR: 19, top: 2.75, bottom: 21.25, l: 7.25, r: 16.75, shoulder: 4, waist: 12, reach: 2, neckReach: 1.2 } as const;

/** The glass: one closed outline round both bulbs, its top and bottom edges lying along the bars. Filled in the solid. */
export function hourglassGlass(ctx: Ctx): Element {
  const { p, s } = ctx;
  const w = strokeK(ctx);
  const { top, bottom, l, r, shoulder, waist, reach, neckReach } = HG;
  const c = (HG.l + HG.r) / 2;
  return polygon(
    [
      p(l, top),
      p(r, top),
      [...p(r, top + shoulder), s(reach)],
      [...p(c + w, waist), s(neckReach)],
      [...p(r, bottom - shoulder), s(reach)],
      p(r, bottom),
      p(l, bottom),
      [...p(l, bottom - shoulder), s(reach)],
      [...p(c - w, waist), s(neckReach)],
      [...p(l, top + shoulder), s(reach)],
    ],
    { fill: true },
  );
}

/** The two bars, drawn as strokes in both variants. */
export const hourglassBars = ({ p }: Ctx): Element[] => [line(p(HG.barL, HG.top), p(HG.barR, HG.top)), line(p(HG.barL, HG.bottom), p(HG.barR, HG.bottom))];

/**
 * The sand: a low mound across the lower bulb, its crown a stroke of ink clear of the bottom bar (higher at
 * 16). Outline: it spans wall to wall. Solid: it is cut out of the filled glass, held a stroke inside the
 * walls, and dropped at 16 where the bulb has no room for it.
 */
export function hourglassSand(ctx: Ctx): Element {
  const { s, solid } = ctx;
  const k = strokeK(ctx);
  const crown = HG.bottom - 2 * k - 0.25;
  const drop = solid ? 0.75 : 1.75;
  const inset = solid ? 2 * k + 0.25 : 0;
  const l = HG.l + inset;
  const r = HG.r - inset;
  const c = (HG.l + HG.r) / 2;
  const y = crown + drop;
  // Quadratic through the crown: the control point sits twice as far above the chord as the crown.
  const d = `M${l} ${y}Q${c} ${y - 2 * drop} ${r} ${y}`;
  return path(transformPath(d, { scale: s(1) }), solid ? { knock: true, min: 20 } : {});
}

/**
 * Hourglass: two bulbs meeting at a narrow waist between a top and a bottom bar, sand mounded in the lower
 * bulb. Solid: the glass fills, the bars stay strokes, the sand is cut out (20 and up). Motion: the sand pulses.
 */
export default defineIcon({
  id: 'hourglass',
  tier: 'rich',
  tags: ['sand', 'timer', 'wait', 'loading', 'duration', 'countdown'],
  category: 'time',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return {
      glass: part([hourglassGlass(ctx)], { origin: p(12, 12) }),
      bars: part(hourglassBars(ctx)),
      sand: part([hourglassSand(ctx)]),
    };
  },
  motion: { recipes: [pulse(['sand'])] },
});
