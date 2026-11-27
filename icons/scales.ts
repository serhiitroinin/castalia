import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Balance scales (UI units, centrelines): a post on the axis from y 3.5, a little above the beam, to the foot at 20.75, standing
 * on a base 8 wide; a level beam across at 6.5 (x 5–19). From each beam end a pan hangs: two cords spreading to a
 * pan 5.5 wide at y 14.5, a half-round bowl (r 2.75) under it. The pans sit 4 of air clear of the post.
 */
export const SCALES = { post: [3.5, 20.75] as const, beam: { y: 6.5, l: 5, r: 19 }, pan: { y: 14.5, half: 2.75 }, base: 4 } as const;

/** One pan hanging from the beam end at `x`: cords, rim and bowl as one path. */
export function pan({ s }: Ctx, x: number): Element {
  const { beam, pan: P } = SCALES;
  const [l, r] = [x - P.half, x + P.half];
  const d = `M${x} ${beam.y}L${l} ${P.y}H${r}ZM${l} ${P.y}A${P.half} ${P.half} 0 0 0 ${r} ${P.y}`;
  return path(transformPath(d, { scale: s(1) }));
}

/**
 * Scales: the scales of justice, a post with a level beam and a pan hanging from each end. Not scale (the
 * bathroom scale) or weight. No solid. Hover: the beam and pans rock about the post top.
 */
export default defineIcon({
  id: 'scales',
  tier: 'standard',
  tags: ['balance', 'justice', 'law', 'legal', 'weigh', 'fair'],
  category: 'finance',
  parts: (ctx) => {
    const { p } = ctx;
    const { post, beam, base } = SCALES;
    return {
      stand: part([line(p(12, post[0]), p(12, post[1])), line(p(12 - base, post[1]), p(12 + base, post[1]))]),
      balance: part(
        [line(p(beam.l, beam.y), p(beam.r, beam.y)), pan(ctx, beam.l), pan(ctx, beam.r)],
        { origin: p(12, beam.y) },
      ),
    };
  },
  motion: { recipes: [wiggle('balance')] },
});
