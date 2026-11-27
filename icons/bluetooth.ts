import { defineIcon, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The rune (UI units, centrelines, stem at x 0): a stem 19 tall (±9.5) and two 6-wide chevrons on its
 * right, the top one from the stem's top to y −4.75, the bottom one mirrored. The diagonals cross the stem
 * at its middle and run on 5.5 to the left, so the mark is 11.5 wide (the wide chevrons keep their counters open at 16). Each bend is softened with the house
 * squircle at joint size (1.5 at the stem ends, 1.2 at the right points), never a hard mitre.
 */
export const RUNE = { half: 9.5, wing: 6, point: 4.75, tail: 5.5, reachEnd: 1.5, reachPoint: 1.2 } as const;

/** Where to draw the rune: stem at `x`, middle at `y`, scale `f`. */
export interface RunePlace {
  readonly x: number;
  readonly y: number;
  readonly f: number;
}

/** The rune in its own place: stem on the centre line. */
export const runeHome: RunePlace = { x: 12, y: 12, f: 1 };

/** The rune's vertices in UI units, in drawing order (tail, bottom point, foot, head, top point, tail). */
export function runePoints(at: RunePlace = runeHome): { q: Vec; reach: number }[] {
  const { half, wing, point, tail, reachEnd, reachPoint } = RUNE;
  const v = (x: number, y: number, reach: number) => ({ q: [at.x + x * at.f, at.y + y * at.f] as Vec, reach });
  return [
    v(-tail, -point, 0),
    v(wing, point, reachPoint),
    v(0, half, reachEnd),
    v(0, -half, reachEnd),
    v(wing, -point, reachPoint),
    v(-tail, point, 0),
  ];
}

/** The rune as one polyline (the Bluetooth mark). Shared by every bluetooth-* icon. */
export function rune(ctx: Ctx, at: RunePlace = runeHome): Element {
  const { p, s } = ctx;
  return polyline(runePoints(at).map(({ q, reach }) => (reach ? [...p(q[0], q[1]), s(reach)] : p(q[0], q[1]))));
}

/**
 * Bluetooth: the rune, one continuous stroke with soft bends. A wireless mark: glyph, no solid.
 * Motion: it pops when switched on.
 */
export default defineIcon({
  id: 'bluetooth',
  tier: 'standard',
  glyph: true,
  tags: ['wireless', 'pairing', 'connection', 'bt', 'devices', 'audio'],
  category: 'devices',
  parts: (ctx) => ({
    rune: part([rune(ctx)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [pop(['rune'], 'state', 'on')] },
});
