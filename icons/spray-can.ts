import { defineIcon, dot, line, part, polygon, roundedRect } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Spray-can: an upright aerosol can, a tall body with a domed shoulder, a cap with a nozzle stub pointing right, and three
 * dots of mist fanning out to the upper right. From 24px a label line crosses the body. No solid.
 */
export default defineIcon({
  id: 'spray-can',
  tier: 'standard',
  tags: ['aerosol', 'spray', 'graffiti', 'paint', 'deodorant', 'mist'],
  category: 'tools',
  parts: ({ p, s }) => ({
    can: part([
      polygon([
        [...p(4.5, 9.5), s(3.5)],
        [...p(14, 9.5), s(3.5)],
        [...p(14, 21.25), s(2)],
        [...p(4.5, 21.25), s(2)],
      ]),
      roundedRect(...p(7.25, 3.5), s(4), s(6), s(1.2)),
      line(p(11.25, 6), p(12.5, 6)),
      line(p(4.5, 14.5), p(14, 14.5), { min: 24 }),
    ]),
    mist: part([dot(p(17, 6)), dot(p(20.75, 3.25)), dot(p(20.75, 8.75))]),
  }),
  motion: { recipes: [pulse(['mist'])] },
});
