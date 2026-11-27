import { circle, defineIcon, part, path, transformPath, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { leafShape } from './leaf.ts';

const FRONT: Vec = [8, 16.25];
const BACK: Vec = [15.75, 15];
const R = 4.5;
/** Where the two stems meet. */
const JOIN: Vec = [14, 3.25];

/**
 * Cherry: a pair, the left cherry in front and the right one behind it (cut back a gap clear of the front one,
 * `clearOf`), their stems curving up to meet at a point, with a leaf off the join from 20px. No solid.
 */
export default defineIcon({
  id: 'cherry',
  tier: 'standard',
  tags: ['cherries', 'fruit', 'berry', 'sweet', 'summer', 'food'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const front = circle(p(...FRONT), s(R));
    return {
      fruit: part([front, ...clearOf(ctx, [circle(p(...BACK), s(R))], [front])]),
      stems: part([
        path(T(`M${FRONT[0]} ${FRONT[1] - R}C8.5 8 11 5 ${JOIN[0]} ${JOIN[1]}`)),
        path(T(`M${BACK[0]} ${BACK[1] - R}C15.25 7.5 14.5 5 ${JOIN[0]} ${JOIN[1]}`)),
      ]),
      leaf: part([{ ...leafShape(ctx, [14.5, 3.75], [20.5, 5.5], 1.75), options: { min: 20 } }]),
    };
  },
});
