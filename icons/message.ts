import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The body of the message-* speech bubble (UI units, centrelines): 2.75–21.25 × 2.75–17.75, ink 20 × 16.5 (the
 * landscape keyline). message draws its corners at reach 5, message-square at 2.
 */
export const BUBBLE = { l: 2.75, r: 21.25, t: 2.75, b: 17.75 } as const;

/**
 * The tail (UI units): a short wedge under the body's bottom-left corner, pointing down and to the left like a
 * comic speech balloon's. It leaves the bottom edge at `front` (13.5) and `back` (10), so a flat run stays
 * between it and the corner, and ends in a tip at (6.5, 21.5), softened over `soft`; its joins with the
 * bottom edge are softened over `join`. The front side runs long and low, the back short and steep.
 */
export const SOFT_TAIL = { front: 13.5, tip: [6.5, 21.5], back: 10, soft: 1.2, join: 1 } as const;

/** The point `d` along the way from `a` to `b`. */
export const toward = (a: Vec, b: Vec, d: number): Vec => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L];
};

/**
 * The bubble outline: the body with squircle corners of `reach` (handles 0.8 of the reach, as the compiler
 * draws them) and the tail, as one path. `fill` for the solid.
 */
export function bubble({ p }: Ctx, reach = 5, opts: { fill?: boolean } = { fill: true }): Element {
  const { l, r, t, b } = BUBBLE;
  const R = reach;
  const h = 0.8 * R;
  const { front, tip, back, soft, join } = SOFT_TAIL;
  const T: Vec = [tip[0], tip[1]];
  const F: Vec = [front, b];
  const J: Vec = [back, b];
  const f = (x: number, y: number): string => {
    const [X, Y] = p(x, y);
    return `${+X.toFixed(4)} ${+Y.toFixed(4)}`;
  };
  const g = (q: Vec): string => f(q[0], q[1]);
  const d = [
    `M${f(l + R, t)}`,
    `L${f(r - R, t)}`,
    `C${f(r - R + h, t)} ${f(r, t + R - h)} ${f(r, t + R)}`,
    `L${f(r, b - R)}`,
    `C${f(r, b - R + h)} ${f(r - R + h, b)} ${f(r - R, b)}`,
    `L${f(F[0] + join, b)}`,
    `Q${g(F)} ${g(toward(F, T, join))}`,
    `L${g(toward(T, F, soft))}`,
    `Q${g(T)} ${g(toward(T, J, soft))}`,
    `L${g(toward(J, T, join))}`,
    `Q${g(J)} ${f(J[0] - join, b)}`,
    `L${f(l + R, b)}`,
    `C${f(l + R - h, b)} ${f(l, b - R + h)} ${f(l, b - R)}`,
    `L${f(l, t + R)}`,
    `C${f(l, t + R - h)} ${f(l + R - h, t)} ${f(l + R, t)}`,
    'Z',
  ].join('');
  return path(d, opts);
}

/**
 * Where a mark sits inside a bubble (UI units): centre `c`, and the largest centreline half-extents `hx`, `hy`
 * a mark may reach from it so its ink keeps a full stroke of air to the bubble's ink at this size
 * (half-extent of the body − 2 strokes). `r` = min(hx, hy) for round or square marks; `round` bubbles
 * narrow towards the top and bottom (a line at offset dy may reach √(r² − dy²)).
 */
export interface BubbleSlot {
  readonly c: Vec;
  readonly hx: number;
  readonly hy: number;
  readonly r: number;
  readonly round: boolean;
}

/** The mark slot of the rectangular bubble (message, message-square): the body's centre (12, 10.25). */
export function bubbleSlot({ stroke, s }: Ctx): BubbleSlot {
  const { l, r, t, b } = BUBBLE;
  const k = stroke / s(1);
  const hx = (r - l) / 2 - 2 * k;
  const hy = (b - t) / 2 - 2 * k;
  return { c: [(l + r) / 2, (t + b) / 2], hx, hy, r: Math.min(hx, hy), round: false };
}

/**
 * `els`, authored around the canvas centre (12, 12), moved so that point lands on the slot centre. Lines,
 * shapes, arcs, circles and dots move; a path (already flattened data) is refused.
 */
export function toSlot({ s }: Ctx, slot: BubbleSlot, els: readonly Element[]): Element[] {
  const dx = s(slot.c[0] - 12);
  const dy = s(slot.c[1] - 12);
  const mv = (q: Vec): Vec => [q[0] + dx, q[1] + dy];
  return els.map((el): Element => {
    switch (el.kind) {
      case 'line':
        return { ...el, a: mv(el.a), b: mv(el.b) };
      case 'shape':
        return { ...el, vertices: el.vertices.map((v) => ({ ...v, x: v.x + dx, y: v.y + dy })) };
      case 'arc':
      case 'circle':
      case 'dot':
        return { ...el, c: mv(el.c) };
      default:
        throw new Error(`toSlot: cannot move a ${el.kind}`);
    }
  });
}

/**
 * The bubble-with-a-mark drawing (as circle-play's `ringMedia`): `shape` is the bubble (filled in the solid),
 * `mark` is cut out of it at stroke width in the solid.
 */
export function bubbleMedia(shape: Element, mark: readonly Element[]) {
  return {
    bubble: part([shape]),
    mark: part(mark.map((el) => ({ ...el, options: { ...el.options, knock: true } }))),
  };
}

/** Message: the empty speech bubble, corners reach 5. Solid: filled. Motion: the bubble pops in on arrival. */
export default defineIcon({
  id: 'message',
  tier: 'standard',
  tags: ['chat', 'comment', 'speech bubble', 'conversation', 'reply', 'feedback'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({ bubble: part([bubble(ctx)], { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [pop(['bubble'], 'state', 'arrive')] },
});
