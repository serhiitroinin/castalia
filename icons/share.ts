import { container, defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Share: an arrow leaving an open-topped tray. Stem on 11.25 (rule 3); the tray spans the full
 * 3.75..20.25 width like `download`, so the icon stays optically centred. The tray top sits 4.5 below
 * the arrowhead wings, its inward lips are 1.5 long so they stay clear of the head and shaft, and
 * the stem stops 5.25 above the tray floor, so head, stem and tray stay apart at 16px.
 * Hover lifts the arrow.
 */
export default defineIcon({
  id: 'share',
  tier: 'lean',
  tags: ['export', 'send', 'upload', 'social'],
  category: 'actions',
  parts: ({ p, r }) => ({
    arrow: part([line(p(11.25, 15), p(11.25, 3.75), { direction: 'as-authored' }), polyline([p(6.75, 8.25), p(11.25, 3.75), p(15.75, 8.25)])]),
    tray: container(
      polyline([
        p(5.25, 12.75),
        [...p(3.75, 12.75), r.inner],
        [...p(3.75, 20.25), r.inner],
        [...p(20.25, 20.25), r.inner],
        [...p(20.25, 12.75), r.inner],
        p(18.75, 12.75),
      ]),
    ),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
