import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The glove (UI units, centrelines): a tall rounded mitt, fuller on the thumb side, narrowing onto a straight cuff
 * that ends flat at the foot.
 */
const GLOVE =
  'M7.75 20.75L7.75 15.75C5.25 14.5 4.25 12.25 4.25 9.75C4.25 5.5 7.75 2.75 12 2.75C16.5 2.75 19.75 5.5 19.75 9.5C19.75 12.25 18.75 14.25 16.75 15.75L16.75 20.75Z';
/** The cuff's top edge, where the mitt sits on it. */
const CUFF_Y = 15.75;
/** The thumb seam: up from the cuff on the left, turning along the knuckles to the right side. */
const THUMB = 'M10 15.75L10 11.5Q10 9.25 12.25 9.25L19.6 9.25';

/** Boxing glove: a padded mitt with the thumb seam marked, on a cuff. No solid. */
export default defineIcon({
  id: 'boxing-glove',
  tier: 'standard',
  tags: ['boxing', 'fight', 'punch', 'sport', 'combat', 'glove'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      glove: part([
        path(transformPath(GLOVE, { scale: s(1) })),
        line(p(7.75, CUFF_Y), p(16.75, CUFF_Y)),
        path(transformPath(THUMB, { scale: s(1) })),
      ]),
    };
  },
});
