import { arc, defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { face, is16 } from './smile.ts';

/** The frown: a short downturned arc (r 4, 225°–315°), its crown at y 16, well under the eyes. */
const frownMouth = (ctx: Ctx): Element => {
  const { p, s } = ctx;
  return is16(ctx) ? arc(p(12, 19.5), s(3.5), 225, 315) : arc(p(12, 20), s(4), 225, 315);
};

/** Frown: smile's face (same ring and eyes) with the mouth turned down. Solid: filled disc, features cut out. */
export default defineIcon({
  id: 'frown',
  tier: 'standard',
  tags: ['sad', 'unhappy', 'face', 'emoji', 'emotion', 'mood'],
  category: 'people',
  solid: true,
  parts: (ctx) => face(ctx, [frownMouth(ctx)]),
});
