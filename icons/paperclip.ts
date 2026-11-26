import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * The clip, authored upright (UI units, centrelines, offsets from its own centre) and turned 45° clockwise,
 * so it leans bottom-left to top-right like link's chain. One wire, three legs: down the outer right leg
 * from its free end, round the wide bottom bend (radius `half`), up the outer left leg, round the narrow
 * top bend (radius `half` / 2), and down the middle leg to its free end.
 * `shift` moves it along the screen to sit the uneven ends (wide bottom, narrow top) on the optical centre.
 */
export const CLIP = { top: -9.75, bottom: 10.25, freeRight: -4, freeMid: 3.5, shift: [0.9, 0.15] } as const;

/** Legs `half` apart: 4.25 at 20/24, 4.75 at 16 so the 2.25 stroke keeps a full stroke of air between them. */
export const clipHalf = (ctx: Ctx): number => (ctx.stroke / ctx.s(1) > 2 ? 4.75 : 4.25);

const f = (v: number): string => String(Math.round(v * 1000) / 1000);

/** The wire as one path with round bends, turned 45° about the canvas centre. */
export function clipWire(ctx: Ctx): Element {
  const h = clipHalf(ctx);
  const { top: T, bottom: B, freeRight: F, freeMid: M, shift } = CLIP;
  // Screen shift → upright offset (inverse of the 45° turn).
  const k = Math.SQRT1_2;
  const cx = 12 + (shift[0] + shift[1]) * k;
  const cy = 12 + (shift[1] - shift[0]) * k;
  const q = (dx: number, dy: number): string => `${f(cx + dx)} ${f(cy + dy)}`;
  const t = h / 2;
  const d =
    `M${q(h, F)}L${q(h, B - h)}A${f(h)} ${f(h)} 0 0 1 ${q(-h, B - h)}` +
    `L${q(-h, T + t)}A${f(t)} ${f(t)} 0 0 1 ${q(0, T + t)}L${q(0, M)}`;
  return path(transformPath(d, { scale: ctx.s(1), rotate: 45, about: [12, 12] }));
}

/**
 * Paperclip: one wire clip with three legs and round bends, leaning on the diagonal like link. Solid: the
 * same wire (there is no container to fill). Motion: a small wiggle on hover.
 */
export default defineIcon({
  id: 'paperclip',
  tier: 'standard',
  tags: ['attachment', 'attach', 'clip', 'file', 'fastener', 'append'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({ clip: part([clipWire(ctx)], { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [wiggle('clip')] },
});
