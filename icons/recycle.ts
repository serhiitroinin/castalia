import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

/** The triangle the arrows chase around: its centre and circumradius (UI units). */
const C = [12, 12.75] as const;
const R = 9.75;
/** Along each side (from its first corner): where the incoming arrow's tip stops and the next arrow starts. */
const TIP = 0.55;
const START = 0.78;
/** The open head: wings this far back from the tip and out from the shaft. */
const WING = 3;

type Pt = readonly [number, number];

/**
 * Recycle: three arrows chasing each other clockwise around a soft triangle, each running along one side with
 * its tail hooked round the corner before it, and pointing at the following arrow's tail. No solid.
 */
export default defineIcon({
  id: 'recycle',
  tier: 'standard',
  tags: ['reuse', 'eco', 'environment', 'green', 'waste', 'sustainable'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const corner = (i: number): Pt => {
      const a = ((-90 + 120 * i) * Math.PI) / 180;
      return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)];
    };
    const along = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const arrow = (i: number) => {
      const [prev, at, next] = [corner(i - 1), corner(i), corner(i + 1)];
      const tail = along(prev, at, START);
      const tip = along(at, next, TIP);
      const len = Math.hypot(next[0] - at[0], next[1] - at[1]);
      const [ux, uy] = [(next[0] - at[0]) / len, (next[1] - at[1]) / len];
      const wing = (side: number) => p(tip[0] - WING * ux - side * WING * uy, tip[1] - WING * uy + side * WING * ux);
      return part([
        polyline([p(...tail), [...p(...at), s(3.5)], p(tip[0] - 0.5 * ux, tip[1] - 0.5 * uy)]),
        polyline([wing(1), p(...tip), wing(-1)]),
      ]);
    };
    return { a: arrow(0), b: arrow(1), c: arrow(2) };
  },
});
