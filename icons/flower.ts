import { circle, defineIcon, dot, geometry as G, line, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { leafShape } from './leaf.ts';

/** The head's centre, the petals' distance from it and their radius (UI units). */
const O = [12, 8.75] as const;
const RP = 3.5;
const R = 3;
const PETALS = 5;

/**
 * The head's outline: five round petals as one scalloped edge, each petal the arc of its circle that lies outside
 * its two neighbours, meeting them at a notch.
 */
function headD(): string {
  const step = 360 / PETALS;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  // Distance from O to a notch, on the bisector between two petal centres.
  const c = Math.cos(rad(step / 2));
  const notch = RP * c + Math.sqrt(RP * RP * c * c - RP * RP + R * R);
  const at = (deg: number, d: number) => [O[0] + d * Math.cos(rad(deg)), O[1] + d * Math.sin(rad(deg))] as const;
  const first = at(-90 - step / 2, notch);
  const parts = [`M${G.fmt(first[0])} ${G.fmt(first[1])}`];
  for (let i = 0; i < PETALS; i++) {
    const end = at(-90 + step / 2 + i * step, notch);
    parts.push(`A${R} ${R} 0 0 1 ${G.fmt(end[0])} ${G.fmt(end[1])}`);
  }
  return `${parts.join('')}Z`;
}

/**
 * Flower: a five-petal bloom with a round centre (a dot at 16px) on a straight stem, with one leaf (leaf's
 * shared shape) branching to the right. Solid: petals and leaf fill, the centre is cut out.
 */
export default defineIcon({
  id: 'flower',
  tier: 'rich',
  tags: ['blossom', 'bloom', 'spring', 'garden', 'plant', 'floral'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const stemTop = O[1] + RP * Math.cos(Math.PI / PETALS) + Math.sqrt(R * R - (RP * Math.sin(Math.PI / PETALS)) ** 2);
    return {
      bloom: part(
        [
          path(transformPath(headD(), { scale: s(1) }), { fill: true }),
          small ? dot(p(...O), undefined, { knock: true }) : circle(p(...O), s(1.75), { knock: true }),
        ],
        { origin: p(12, stemTop) },
      ),
      stem: part([
        line(p(12, stemTop), p(12, 21.25)),
        leafShape(ctx, [12, 20.5], [19, 16.5], 2.5, 0, 0.6),
      ]),
    };
  },
});
