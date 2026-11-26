import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrow, tray } from './download.ts';

/** The download drawing with the arrow mirrored: same tray, same span, head at the top. */
export default defineIcon({
  id: 'upload',
  tier: 'standard',
  tags: ['send', 'export', 'publish', 'attach', 'tray', 'arrow'],
  category: 'actions',
  solid: true,
  parts: (ctx) => ({
    tray: part(tray(ctx)),
    arrow: part(arrow(ctx, false)),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
