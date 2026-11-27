import { circle, defineIcon, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { clockHands, strokeK } from './clock.ts';

/** Stopwatch face centre (UI units): low, leaving the top to the crown. */
export const TIMER_C: Vec = [12, 13.25];
/** Face radius per stroke `k` (UI units): 7.75 at 24 and 20, 7.5 at 16. */
export const timerR = (k: number): number => (k > 2 ? 7.5 : 7.75);
/** Crown button: a cap bar at y 2.75, x 9.5–14.5, on a stem down to the ring. */
export const CROWN = { y: 2.75, l: 9.5, r: 14.5 } as const;

/** The crown as one stroke: cap bar and stem (a T), the stem landing on the ring's top. */
export function timerCrown({ s }: Ctx): Element {
  const top = TIMER_C[1] - timerR(1.5);
  return path(transformPath(`M${CROWN.l} ${CROWN.y}H${CROWN.r}M12 ${CROWN.y}V${top}`, { scale: s(1) }));
}

/**
 * The side button, from 20px: a short radial stroke at about 1:30, a stroke of ink clear of the ring (+ a
 * quarter for snapping), 1.5 long.
 */
export function timerButton({ p }: Ctx): Element {
  const k = 1.8;
  const a = (-45 * Math.PI) / 180;
  const r0 = timerR(k) + 2 * k + 0.25;
  const at = (r: number): Vec => p(TIMER_C[0] + r * Math.cos(a), TIMER_C[1] + r * Math.sin(a));
  return line(at(r0), at(r0 + 1.5), { min: 20 });
}

/** The ring (filled in solid). */
export const timerRing = (ctx: Ctx, options: { fill?: true } = { fill: true }): Element =>
  circle(ctx.p(...TIMER_C), ctx.s(timerR(strokeK(ctx))), options);

/** The stopwatch's parts: ring, clock's bent hands (cut out in solid), crown, side button. */
export function timerParts(ctx: Ctx) {
  const { p, solid } = ctx;
  return {
    face: part([timerRing(ctx)], { origin: p(...TIMER_C) }),
    hands: part([clockHands(ctx, TIMER_C, timerR(strokeK(ctx)), undefined, solid ? { knock: true } : {})], { origin: p(...TIMER_C) }),
    crown: part([timerCrown(ctx), timerButton(ctx)]),
  };
}

/**
 * Timer: a stopwatch. clock's face (ring and bent hands) made smaller (r 7.75, 7.5 at 16) and set low, a
 * T-shaped crown button on top and, from 20px, a short side button at 1:30. Solid: the face fills, hands
 * cut out; crown and button stay drawn. Motion: the hands sweep round.
 */
export default defineIcon({
  id: 'timer',
  tier: 'standard',
  tags: ['stopwatch', 'countdown', 'duration', 'lap', 'time', 'chronometer'],
  category: 'time',
  solid: true,
  parts: (ctx) => timerParts(ctx),
  motion: { recipes: [turn('hands', 360, 'hover', 'sweep')] },
});
