import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Folder 19×16 with a tab on the left: squircle corners (reach 3.5 top left, 4.5 body, 1.2 at the tab
 * joints). The front-flap line ships from 20px, the label stroke from 24px. Solid: filled, both cut out.
 */
export default defineIcon({
  id: 'folder',
  tier: 'lean',
  tags: ['directory', 'files', 'collection'],
  category: 'files',
  solid: true,
  parts: ({ p, s }) => ({
    folder: part([
      polygon(
        [
          [...p(2.5, 4), s(3.5)],
          [...p(9.5, 4), s(1.2)],
          [...p(11.8, 6.5), s(1.2)],
          [...p(21.5, 6.5), s(4.5)],
          [...p(21.5, 20), s(4.5)],
          [...p(2.5, 20), s(4.5)],
        ],
        { fill: true },
      ),
      line(p(2.5, 10.5), p(21.5, 10.5), { knock: true, min: 20 }),
      line(p(15, 15.5), p(18, 15.5), { knock: true, min: 24 }),
    ]),
  }),
  motion: { recipes: [pop(['folder'], 'state', 'open')] },
});
