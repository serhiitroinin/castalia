import { circle, defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Almond 18.5×14 (lids at y 5 / 19) with soft rounded corners instead of points: each corner is a short
 * curve, so the lids meet in one continuous line.
 */
const almond =
  'M3.1 11.1C5.1 7.3 8.3 5 12 5C15.7 5 18.9 7.3 20.9 11.1Q21.35 12 20.9 12.9C18.9 16.7 15.7 19 12 19C8.3 19 5.1 16.7 3.1 12.9Q2.65 12 3.1 11.1Z';

/**
 * Iris radius. The lid-to-iris ink gap must be ≥ the stroke: 7 − r − stroke ≥ stroke, so r 3.25 at
 * 20 and 24, and r 2.5 at 16 (stroke 2.25).
 */
const irisR = (stroke: number): number => (stroke > 2 ? 2.5 : 3.25);

/** The eye as both eye and eye-off draw it (eye-off only adds the slash). */
export function eyeParts({ p, s, stroke }: Ctx) {
  return {
    lid: part([path(transformPath(almond, { scale: s(1) }), { fill: true })], { origin: p(12, 12) }),
    iris: part([circle(p(12, 12), s(irisR(stroke / s(1))), { knock: true })], { origin: p(12, 12) }),
  };
}

/**
 * Eye: a soft almond with a round iris. Solid: the almond is filled and the iris ring is cut out,
 * leaving a filled pupil inside a clear ring.
 */
export default defineIcon({
  id: 'eye',
  tier: 'standard',
  tags: ['view', 'visible', 'show', 'see', 'preview', 'watch'],
  category: 'actions',
  solid: true,
  parts: (ctx) => eyeParts(ctx),
  motion: { recipes: [pop(['iris'], 'state', 'show')] },
});
