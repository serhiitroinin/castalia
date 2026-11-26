import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { ARCHIVE, archiveBody, archiveLid, lidBottom } from './archive.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * Archive-arrow-up (unarchive, restore): the `archive` box with an up arrow in place of the handle slot.
 * The arrow fills the body, a stroke of ink clear of the lid and the floor at every size; its head is
 * arrow-up's, shrunk to fit (wing 3.5 at most, about half the arrow's length at 16). No solid.
 */
export default defineIcon({
  id: 'archive-arrow-up',
  tier: 'standard',
  tags: ['unarchive', 'restore', 'box', 'storage', 'backup', 'retrieve'],
  category: 'files',
  parts: (ctx) => {
    const k = ctx.stroke / ctx.s(1);
    const tip = lidBottom(ctx) + 2 * k;
    const tail = ARCHIVE.b - 2 * k;
    const wing = Math.min(3.5, (tail - tip) * 0.55);
    return {
      lid: part([archiveLid(ctx)]),
      body: part([archiveBody(ctx)]),
      arrow: part(arrowBetween(ctx, [12, tail], [12, tip], wing)),
    };
  },
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
