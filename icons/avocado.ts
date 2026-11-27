import { circle, defineIcon, part, path, transformPath } from '@castalia/dsl';
import { is16 } from './server.ts';

/** The avocado half (UI units, centrelines): a pear, a narrow round neck on top, a full round bulb below. */
const BODY =
  'M12 2.75C14 2.75 14.75 4.75 15.5 7.25C16.25 9.25 18.75 10.75 18.75 14.75C18.75 18.5 15.75 21.25 12 21.25' +
  'C8.25 21.25 5.25 18.5 5.25 14.75C5.25 10.75 7.75 9.25 8.5 7.25C9.25 4.75 10 2.75 12 2.75Z';

/**
 * Avocado: a cut half, front view: the pear outline (a waist under the neck, unlike egg's plain oval) and the
 * round pit in the bulb. At 16px the pit shrinks to stay a full stroke clear of the skin. No solid.
 */
export default defineIcon({
  id: 'avocado',
  tier: 'standard',
  tags: ['fruit', 'guacamole', 'healthy', 'vegan', 'food', 'vegetable'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      skin: part([path(transformPath(BODY, { scale: s(1) }))]),
      pit: part([circle(p(12, 14.75), s(is16(ctx) ? 1.75 : 2.5))]),
    };
  },
});
