import { defineIcon, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clockFace, strokeK } from './clock.ts';

/** Watch face centre and radius (UI units): 7.5 at every size, so the face dominates the straps. */
export const WATCH_C: Vec = [12, 12];
export const watchR = (_k: number): number => 7.5;
/** Strap half-width and the strap ends (UI units, centrelines). */
export const STRAP = { half: 4.5, end: 2.5, top: 3.5, bottom: 20.5, reach: 2 } as const;

/**
 * One strap: a tapered U with soft corners (reach 2), 9 wide where it meets the ring and 5 wide at its end.
 * `dir` -1 = top, 1 = bottom.
 */
function strap({ p, s }: Ctx, r: number, dir: -1 | 1): Element {
  const [cx, cy] = WATCH_C;
  const h = STRAP.half;
  const e = STRAP.end;
  const meet = cy + dir * Math.sqrt(r * r - h * h);
  const end = dir < 0 ? STRAP.top : STRAP.bottom;
  return polyline([p(cx - h, meet), [...p(cx - e, end), s(STRAP.reach)], [...p(cx + e, end), s(STRAP.reach)], p(cx + h, meet)]);
}

/**
 * Watch: clock's face (ring and bent hands, `clockFace`) at r 7.5, a tapered strap above and below ending
 * soft-cornered near the live area's edges, and a short crown at 3 o'clock (20 and up). No solid.
 */
export default defineIcon({
  id: 'watch',
  tier: 'rich',
  tags: ['wristwatch', 'wearable', 'smartwatch', 'time', 'analog', 'accessory'],
  category: 'time',
  parts: (ctx) => {
    const r = watchR(strokeK(ctx));
    const { face, hands } = clockFace(ctx, { c: WATCH_C, r });
    const { p } = ctx;
    const crown = line(p(WATCH_C[0] + r, WATCH_C[1]), p(WATCH_C[0] + r + 1.75, WATCH_C[1]), { min: 20 });
    return { face, hands, straps: part([strap(ctx, r, -1), strap(ctx, r, 1)]), crown: part([crown]) };
  },
});
