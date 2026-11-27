import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import type { BubbleSlot } from './message.ts';

/**
 * The round speech bubble (UI units, centrelines): a circle r 8.5 about (12.5, 11.25) (ink 18.5 at 24), opened
 * at the lower left between 112° and 145° for a tail whose tip sits at (4.25, 21.25), pointing down and left as
 * message's does: a long low front side, a short steep back. The tip is softened over 1.2, the two joins where
 * the tail leaves the circle over 1.
 */
export const ROUND_BUBBLE = { c: [12.5, 11.25], r: 8.5, from: 145, to: 112, tip: [4.25, 21.25], tipSoft: 1.2, joinSoft: 1 } as const;

const rad = (deg: number): number => (deg * Math.PI) / 180;
const on = (c: readonly number[], r: number, deg: number): Vec => [c[0]! + r * Math.cos(rad(deg)), c[1]! + r * Math.sin(rad(deg))];
const toward = (a: Vec, b: Vec, d: number): Vec => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L];
};

/** The round bubble outline. `fill` for the solid. */
export function roundBubble({ p, s }: Ctx, opts: { fill?: boolean } = { fill: true }): Element {
  const { c, r, from, to, tip, tipSoft, joinSoft } = ROUND_BUBBLE;
  const T: Vec = [tip[0], tip[1]];
  const B = on(c, r, from); // the tail's back leaves the circle here
  const A = on(c, r, to); // the tail's lower side leaves the circle here
  const dj = (joinSoft / r) * (180 / Math.PI);
  const arcStart = on(c, r, from + dj);
  const arcEnd = on(c, r, to - dj);
  const f = (q: Vec): string => {
    const [x, y] = p(q[0], q[1]);
    return `${+x.toFixed(4)} ${+y.toFixed(4)}`;
  };
  const R = s(r);
  const d = [
    `M${f(toward(T, B, tipSoft))}`,
    `L${f(toward(B, T, joinSoft))}`,
    `Q${f(B)} ${f(arcStart)}`,
    `A${R} ${R} 0 1 1 ${f(arcEnd)}`,
    `Q${f(A)} ${f(toward(A, T, joinSoft))}`,
    `L${f(toward(T, A, tipSoft))}`,
    `Q${f(T)} ${f(toward(T, B, tipSoft))}`,
    'Z',
  ].join('');
  return path(d, opts);
}

/** The mark slot of the round bubble: its centre, radius r − 2 strokes. */
export function roundBubbleSlot({ stroke, s }: Ctx): BubbleSlot {
  const k = stroke / s(1);
  const lim = ROUND_BUBBLE.r - 2 * k;
  return { c: [ROUND_BUBBLE.c[0], ROUND_BUBBLE.c[1]], hx: lim, hy: lim, r: lim, round: true };
}

/** Message-circle: the empty round speech bubble. Solid: filled. */
export default defineIcon({
  id: 'message-circle',
  tier: 'standard',
  tags: ['chat', 'comment', 'speech bubble', 'conversation', 'round', 'reply'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({ bubble: part([roundBubble(ctx)], { origin: ctx.p(...ROUND_BUBBLE.c) }) }),
});
