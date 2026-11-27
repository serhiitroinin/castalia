import { circle, defineIcon, dot, part, polyline, type Ctx, type Element } from '@castalia/dsl';

export type Pt = readonly [number, number];
/** A figure vertex: a plain point, or `[x, y, true]` for a bent joint (elbow, knee) that takes the joint reach. */
export type Joint = Pt | readonly [number, number, true];

/** 16px (stroke 2.25 in 24-unit space): the figure family draws a smaller head there, as person-running. */
export const figure16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** The sports figures' head radius: person-running's (2.25, 1.875 at 16). */
export const headR = (ctx: Ctx): number => (figure16(ctx) ? 1.875 : 2.25);

/**
 * The figure's head (UI units in). At 16 and 24 the centre is rounded to the step (0.75 and 0.5) that puts the
 * head's extremes on the pixel grid, so snapping keeps it round.
 */
export function head(ctx: Ctx, c: Pt): Element {
  const k = ctx.stroke / ctx.s(1);
  const step = k > 2 ? 0.75 : k < 1.6 ? 0.5 : 0;
  const q = (v: number): number => (step ? Math.round(v / step) * step : v);
  return circle(ctx.p(q(c[0]), q(c[1])), ctx.s(headR(ctx)));
}

/** A limb or trunk as one stroke (UI units in); bent joints carry person-running's 1.5 reach. */
export function limb(ctx: Ctx, pts: readonly Joint[]): Element {
  const { p, s } = ctx;
  return polyline(pts.map((q) => (q.length === 3 ? [...p(q[0], q[1]), s(1.5)] : p(q[0], q[1]))));
}

/** Deck y, kicktail rise and wheel centres of the board (UI units). */
const BOARD = { y: 18.25, x0: 2.75, x1: 21.25, kick: 2, wheels: [6.25, 17.75], wheelY: 20.5, wheelR: 1.25 } as const;

/**
 * Skateboarding: a skater riding to the right on a board seen from the side. The board is a deck with both tails
 * kicked up and two wheels under it; the skater crouches on it, knees bent, the arms out level for balance and the
 * head forward. The figure shares the sports figures' head and limb stroke (helpers here). No solid.
 */
export default defineIcon({
  id: 'skateboarding',
  tier: 'standard',
  tags: ['skateboard', 'skater', 'skate', 'board', 'sport', 'street'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = figure16(ctx);
    const { y, x0, x1, kick } = BOARD;
    const neck: Pt = [11.75, 8.5];
    const hip: Pt = small ? [10.25, 12.75] : [10.25, 12.5];
    return {
      skater: part([
        head(ctx, small ? [14.75, 3.75] : [13.75, 4.5]),
        limb(ctx, [[4.75, 11.25], [8, 9.25, true], neck, [15.25, 9.75, true], [19, 8.5]]),
        limb(ctx, [neck, hip]),
        limb(ctx, [[15, y], [14.25, 13.5, true], hip, [6.75, 14.25, true], [9, y]]),
      ]),
      board: part([
        polyline([p(x0, y - kick), [...p(x0 + kick, y), s(1.5)], [...p(x1 - kick, y), s(1.5)], p(x1, y - kick)]),
        ...BOARD.wheels.map((x) => dot(p(x, BOARD.wheelY), s(BOARD.wheelR))),
      ]),
    };
  },
});
