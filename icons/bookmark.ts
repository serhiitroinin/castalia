import { defineIcon, part, path, polygon, transformPath } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Bookmark: a 14×18.5 ribbon with squircle top corners (reach 4.5), soft tails (reach 1.5) and a
 * rounded notch 4.75 deep. The heart's partner: same upper-left highlight from 24px. Solid: filled, the
 * highlight cut out.
 */
export default defineIcon({
  id: 'bookmark',
  tier: 'standard',
  tags: ['save', 'saved', 'ribbon', 'favourite', 'reading', 'mark'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => ({
    bookmark: part(
      [
        polygon(
          [
            [...p(5, 2.75), s(4.5)],
            [...p(19, 2.75), s(4.5)],
            [...p(19, 21.25), s(1.5)],
            [...p(12, 16.5), s(2)],
            [...p(5, 21.25), s(1.5)],
          ],
          { fill: true },
        ),
        path(transformPath('M8.25 9.25V8.5a2.5 2.5 0 0 1 1.75-2.4', { scale: s(1) }), { knock: true, min: 24 }),
      ],
      { origin: p(12, 12) },
    ),
  }),
  motion: { recipes: [pop(['bookmark'], 'state', 'save')] },
});
