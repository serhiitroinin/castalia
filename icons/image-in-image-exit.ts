import { defineIcon, part, roundedRect, type Vec } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { trim } from './image.ts';
import { INSET, SCREEN, inset, insetBox } from './image-in-image.ts';
import { nudge } from './_motion.ts';

/** Arrow tip (on the diagonal, inside the screen's corner curve) and head size, UI units. */
const TIP = 4.5;
const WING = 2.5;

const segDist = (q: Vec, a: Vec, b: Vec): number => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
};

/**
 * Leave picture in picture: image-in-image's screen and complete inset, with a diagonal arrow leaving
 * the inset's top-left corner (one clear pixel from it) and running out through the screen's top-left
 * corner. The screen opens around the arrow, a stroke of ink gap from it, so the head has room at 16
 * and the arrow reads as leaving the frame rather than resizing it.
 */
export default defineIcon({
  id: 'image-in-image-exit',
  tier: 'standard',
  tags: ['exit picture in picture', 'pip', 'restore', 'full size', 'window', 'inset'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, r, stroke } = ctx;
    const u = stroke / s(1);
    const px = u > 2 ? 16 : u > 1.6 ? 20 : 24;
    // The inset's rounded corner crosses the diagonal at `x + r(1 - 1/√2)`; the tail's cap keeps a pixel off it.
    const corner = insetBox(ctx).x + INSET.r * (1 - Math.SQRT1_2);
    const tail = corner - (u + 24 / px) * Math.SQRT1_2;
    const k = WING * Math.SQRT2;
    const strokes: [Vec, Vec][] = [
      [p(tail, tail), p(TIP, TIP)],
      [p(TIP, TIP), p(TIP + k, TIP)],
      [p(TIP, TIP), p(TIP, TIP + k)],
    ];
    const R = s(2 * u + 0.25);
    const screen = roundedRect(...p(SCREEN.x, SCREEN.y), s(SCREEN.w), s(SCREEN.h), r.outer);
    return {
      frame: part(trim(ctx, screen, (q) => strokes.some(([a, b]) => segDist(q, a, b) < R))),
      inset: part([inset(ctx)]),
      arrow: part(arrowBetween(ctx, [tail, tail], [TIP, TIP], WING)),
    };
  },
  motion: { recipes: [nudge('arrow', [-1, -1])] },
});
