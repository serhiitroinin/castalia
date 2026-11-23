import { container, defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Share: an arrow leaving an open-topped tray. Stem on 11.25 (rule 3), tray centred. Hover lifts the arrow. */
export default defineIcon({
  id: 'share',
  tier: 'lean',
  tags: ['export', 'send', 'upload', 'social'],
  category: 'actions',
  parts: ({ p, r }) => ({
    arrow: part([line(p(11.25, 14.25), p(11.25, 3.75), { direction: 'as-authored' }), polyline([p(7.5, 7.5), p(11.25, 3.75), p(15, 7.5)])]),
    tray: container(
      polyline([
        p(8.25, 9.75),
        [...p(5.25, 9.75), r.inner],
        [...p(5.25, 20.25), r.inner],
        [...p(18.75, 20.25), r.inner],
        [...p(18.75, 9.75), r.inner],
        p(15.75, 9.75),
      ]),
    ),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
