import { arc, circle, defineIcon, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { clockHands, strokeK } from './clock.ts';

/** Face centre (UI units): a unit below centre, leaving the top corners to the bells. */
export const ALARM_C: Vec = [12, 13];
/** Face radius per stroke `k` (UI units): 8 at 24 and 20, 7.5 at 16. */
export const alarmR = (k: number): number => (k > 2 ? 7.5 : 8);

/**
 * The bells: an arc over each upper diagonal, concentric with the face two strokes out (a stroke of ink gap),
 * as bell-ring's waves sit round the dome. Each spans as far either side of the diagonal as keeps its ends a
 * quarter inside the live area (x 2.25 and 21.75).
 */
function bells({ p, s }: Ctx, k: number): Element[] {
  const R = alarmR(k) + 2 * k;
  const half = 45 - (Math.acos(9.75 / R) * 180) / Math.PI;
  const c = p(...ALARM_C);
  return [arc(c, s(R), -135 - half, -135 + half), arc(c, s(R), -45 - half, -45 + half)];
}

/** The two feet: short strokes leaving the ring at about 5 and 7 o'clock, along the radius, 2.25 long (2 at 16). */
function feet({ p }: Ctx, k: number): Element[] {
  const r = alarmR(k);
  const len = k > 2 ? 2 : 2.25;
  return [55, 125].map((deg) => {
    const a = (deg * Math.PI) / 180;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    return line(p(ALARM_C[0] + r * x, ALARM_C[1] + r * y), p(ALARM_C[0] + (r + len) * x, ALARM_C[1] + (r + len) * y));
  });
}

/**
 * The alarm clock without its hands: clock's ring made smaller (`alarmR`), two bells (arcs) over the upper diagonals
 * and two feet. Solid: the face fills; bells and feet stay drawn. `inner` goes in the face (knocked out
 * in solid).
 */
export function alarmParts(ctx: Ctx, inner: readonly Element[]) {
  const { p, s, solid } = ctx;
  const k = strokeK(ctx);
  return {
    face: part([circle(p(...ALARM_C), s(alarmR(k)), { fill: true }), ...feet(ctx, k)], { origin: p(...ALARM_C) }),
    bells: part(bells(ctx, k), { origin: p(...ALARM_C) }),
    hands: part(solid ? inner.map((el) => ({ ...el, options: { ...el.options, knock: true } }) as Element) : [...inner], { origin: p(...ALARM_C) }),
  };
}

/**
 * Alarm-clock: clock's face and bent hands on a smaller ring (r 8, 7.5 at 16) a unit low, a bell arc
 * over each upper diagonal (concentric, as bell-ring's waves) and two short feet. Solid: the face fills,
 * hands cut out; bells and feet stay drawn.
 * Motion: the bells shake.
 */
export default defineIcon({
  id: 'alarm-clock',
  tier: 'rich',
  tags: ['alarm', 'wake up', 'morning', 'reminder', 'time', 'ring'],
  category: 'time',
  solid: true,
  parts: (ctx) => alarmParts(ctx, [clockHands(ctx, ALARM_C, alarmR(strokeK(ctx)))]),
  motion: { recipes: [wiggle('bells', 'hover', 'ring')] },
});
