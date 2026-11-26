import { arc, circle, defineIcon, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { strokeK } from './home.ts';

/**
 * Anchor geometry (UI units, centrelines): the ring on top, the flukes an arc of radius `arcR` about
 * (12, `arcY`) swept `sweep`° either side of straight down, the crossbar `bar` each side of the shank.
 */
export const ANCHOR = { ringY: 5, ringR: 2, arcY: 10.75, arcR: 10, sweep: 62, bar: 4.5, barb: 2.75, spread: 50 } as const;

/**
 * The anchor's elements: a ring (r 2; 1.75 at 16, so its counter stays open and the crossbar clears it), a
 * shank from the ring to the bottom of the flukes, a crossbar a stroke of counter below the ring, and the
 * flukes as a shallow arc (r 10, 124° of sweep) ending in open arrowheads (wings 2.75, 50° off the arc's
 * line), the classic fluke points.
 */
function anchorParts(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const { ringY, arcY, arcR, sweep, bar } = ANCHOR;
  const ringR = k > 2 ? 1.75 : ANCHOR.ringR;
  const barY = ringY + ringR + 2 * k + 0.5;
  const barb = k > 2 ? 2 : ANCHOR.barb;
  const t = (sweep * Math.PI) / 180;
  const dx = arcR * Math.sin(t);
  const ty = arcY + arcR * Math.cos(t);
  return [
    circle(p(12, ringY), s(ringR)),
    line(p(12, ringY + ringR), p(12, arcY + arcR)),
    line(p(12 - bar, barY), p(12 + bar, barY)),
    arc(p(12, arcY), s(arcR), 90 - sweep, 90 + sweep),
    ...[-1, 1].map((side) => {
      // Travel direction at the tip, outward and up along the arc; the wings sweep back from it by `spread`.
      const d: Vec = [side * Math.cos(t), -Math.sin(t)];
      const tip: Vec = [12 + side * dx, ty];
      const wing = (a: number): Vec => {
        const u = -d[0] * Math.cos(a) + d[1] * Math.sin(a);
        const v = -d[0] * Math.sin(a) - d[1] * Math.cos(a);
        return p(tip[0] + barb * u, tip[1] + barb * v);
      };
      const spread = (ANCHOR.spread * Math.PI) / 180;
      return polyline([wing(spread), p(...tip), wing(-spread)]);
    }),
  ];
}

/** Anchor: ring, shank, crossbar and shallow flukes with arrowhead points. No solid. Motion: swings from the ring. */
export default defineIcon({
  id: 'anchor',
  tier: 'rich',
  tags: ['nautical', 'harbor', 'ship', 'boat', 'marine', 'port'],
  category: 'navigation',
  parts: (ctx) => ({ anchor: part(anchorParts(ctx), { origin: ctx.p(12, ANCHOR.ringY) }) }),
  motion: { recipes: [wiggle('anchor')] },
});
