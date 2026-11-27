import { defineIcon, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { LIST } from './list.ts';

/** Rails run across the live area (centrelines 3.25–20.75, list's span) on list's rows; knobs sit at these positions. */
export const RAIL = { from: LIST.x0, to: LIST.x1, at: LIST.ys, knobs: [8, 16, 10.5] } as const;

/** Knob radius (centreline): 2, 2.25 at 16 so the ring's hole stays open under the heavier stroke. */
const knobR = ({ stroke, s }: Ctx): number => (stroke / s(1) > 2 ? 2.25 : 2);

/**
 * Three rails with a ring knob on each: one path for the rails, which stop at the rings so each knob reads as
 * threaded on its rail, and one for the rings. `vertical` swaps the axes (rails upright, knobs at the same
 * positions down them). Solid: the rings fill.
 */
export function sliders(ctx: Ctx, vertical: boolean) {
  const { p, s, solid } = ctx;
  const at = (u: number, v: number): Vec => (vertical ? p(v, u) : p(u, v));
  const f = (q: Vec): string => `${q[0]} ${q[1]}`;
  const r = knobR(ctx);
  const R = s(r);
  let rails = '';
  let rings = '';
  RAIL.at.forEach((v, i) => {
    const u = RAIL.knobs[i]!;
    const a = at(u - r, v);
    const b = at(u + r, v);
    rails += `M${f(at(RAIL.from, v))}L${f(a)}M${f(b)}L${f(at(RAIL.to, v))}`;
    rings += `M${f(a)}A${R} ${R} 0 1 0 ${f(b)}A${R} ${R} 0 1 0 ${f(a)}Z`;
  });
  return {
    rails: part([path(rails)]),
    knobs: part([path(rings, solid ? { fill: true } : {})]),
  };
}

/**
 * Sliders-horizontal: three rails on list's rows (y 5 / 12 / 19) with ring knobs (r 2; 2.25 at 16) at 8, 16 and 10.5, so
 * the settings read as set to different values. Solid: the knobs fill; the rails stay lines.
 */
export default defineIcon({
  id: 'sliders-horizontal',
  tier: 'lean',
  tags: ['adjust', 'tune', 'controls', 'options', 'preferences', 'mixer', 'filters'],
  category: 'actions',
  solid: true,
  parts: (ctx) => sliders(ctx, false),
});
