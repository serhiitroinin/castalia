import { defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * The left half-disc, filled flush to the ring, as one continuous stroke. Outline variants have no fills, so it is
 * drawn as contrast's `filledHalf` is (concentric half arcs two thirds of a stroke apart, 1 px at every size, so
 * neighbours overlap into one fill), but the arcs are joined into a single serpentine along the diameter: down the
 * diameter, up the next arc in, back down the one inside it, and so on to the centre. One stroke, one element.
 * Unlike contrast (right half, a stroke clear of the ring), the fill here meets the ring.
 */
function filledLeftHalf({ p, s, stroke }: Pick<Ctx, 'p' | 's' | 'stroke'>): string {
  const w = stroke / s(1);
  const step = (2 / 3) * w;
  const R = 10 - w / 2;
  const y = (v: number): number => p(12, v)[1];
  const [x, top] = p(12, 12 - R);
  const out = [`M${x} ${top}L${x} ${y(12 + R)}`];
  // Odd arcs run bottom to top through the left (clockwise on screen), even arcs back down.
  let up = true;
  for (let r = R - step; r > 0; r -= step) {
    const S = s(r);
    const [from, to] = up ? [y(12 + r), y(12 - r)] : [y(12 - r), y(12 + r)];
    out.push(`L${x} ${from}A${S} ${S} 0 0 ${up ? 1 : 0} ${x} ${to}`);
    up = !up;
    if (r <= w) break;
  }
  return out.join('');
}

/** circle's ring with its left half filled (half, split, a theme toggle). No solid. */
export default defineIcon({
  id: 'circle-half',
  tier: 'lean',
  tags: ['half', 'split', 'contrast', 'theme', 'shape', 'round'],
  category: 'shapes',
  parts: (ctx) => ({
    ring: ringMedia(ctx, []).ring,
    half: part([path(filledLeftHalf(ctx))]),
  }),
});
