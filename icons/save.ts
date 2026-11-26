import { defineIcon, part, polygon, polyline } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Floppy disk 17×17 (reach 5) with its top-right corner cut (reach 1.2 at the cut), a shutter hanging
 * from the top edge and a label rising from the bottom edge (reach 2). The same drawing at 16: a
 * smaller shutter and label lightened the ink but read as a face. Solid: filled disk, shutter and
 * label cut out.
 */
export default defineIcon({
  id: 'save',
  tier: 'standard',
  tags: ['floppy', 'disk', 'store', 'persist', 'diskette', 'keep'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r }) => {
    const knock = { knock: true } as const;
    return {
      disk: part([
        polygon(
          [
            [...p(3.5, 3.5), r.outer],
            [...p(16.5, 3.5), s(1.2)],
            [...p(20.5, 7.5), s(1.2)],
            [...p(20.5, 20.5), r.outer],
            [...p(3.5, 20.5), r.outer],
          ],
          { fill: true },
        ),
        polyline([p(8.5, 3.5), [...p(8.5, 8.5), s(1.5)], [...p(14.5, 8.5), s(1.5)], p(14.5, 3.5)], knock),
        polyline([p(8, 20.5), [...p(8, 14.5), s(2)], [...p(16, 14.5), s(2)], p(16, 20.5)], knock),
      ]),
    };
  },
  motion: { recipes: [pop(['disk'], 'state', 'saved')] },
});
