import { container, defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Share: an arrow leaving an open-topped tray. Stem on 11.25 (rule 3); the tray spans the full
 * 3.75..20.25 width like `download`, so the icon stays optically centred. The tray top sits 6 below
 * the arrowhead wings (two clear pixel rows at 16px), its inward lips are 1.5 long so they stay
 * clear of the head and shaft, and the stem stops on the lip row, so it rises out of the tray's
 * mouth and head, stem and tray stay apart at 16px.
 * Hover lifts the arrow.
 */
export default defineIcon({
  id: 'share',
  tier: 'lean',
  tags: ['export', 'send', 'upload', 'social'],
  category: 'actions',
  parts: ({ p, r }) => ({
    arrow: part([line(p(11.25, 14.25), p(11.25, 3.75), { direction: 'as-authored' }), polyline([p(6.75, 8.25), p(11.25, 3.75), p(15.75, 8.25)])]),
    tray: container(
      polyline([
        p(5.25, 14.25),
        [...p(3.75, 14.25), r.inner],
        [...p(3.75, 20.25), r.inner],
        [...p(20.25, 20.25), r.inner],
        [...p(20.25, 14.25), r.inner],
        p(18.75, 14.25),
      ]),
    ),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
