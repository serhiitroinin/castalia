import { defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

type Pt = readonly [number, number];

/** arrow-right's head: wings 4.5 back and 4.5 out from the tip (arms 4.5√2 at 45° to the shaft). */
export const WING = 4.5;
/** The tip sits this far past the shaft end, as on arrow-right. */
export const OVERRUN = 0.5;

/**
 * An arrow-right-style arrow from `tail` to `tip` (UI units), any direction: a shaft stopping 0.5
 * short of the tip plus an open head. Diagonals keep the same arm length and angle. `wing` scales the
 * head for arrows drawn small inside a ring.
 */
export function arrowBetween({ p }: Pick<Ctx, 'p'>, tail: Pt, tip: Pt, wing = WING) {
  const dx = tip[0] - tail[0];
  const dy = tip[1] - tail[1];
  const len = Math.hypot(dx, dy);
  const [ux, uy] = [dx / len, dy / len];
  const [nx, ny] = [-uy, ux];
  const at = (back: number, out: number) => p(tip[0] - back * ux + out * nx, tip[1] - back * uy + out * ny);
  return [
    line(p(...tail), at(OVERRUN, 0)),
    polyline([at(wing, wing), p(...tip), at(wing, -wing)]),
  ];
}

/**
 * arrow-right turned up: x 12, tail at 20.5, tip at 5. Like arrow-right it sits 1 unit off centre,
 * away from the head, so the head's mass doesn't pull it up. A direction glyph: no solid.
 */
export default defineIcon({
  id: 'arrow-up',
  tier: 'lean',
  glyph: true,
  tags: ['up', 'upward', 'north', 'ascend', 'top', 'raise', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [12, 20.5], [12, 5])),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
