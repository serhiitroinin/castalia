import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { radioParts } from './radio.ts';

/**
 * Radio off: the radio crossed by the `off` slash on the full diagonal (2.75 to 21.25, the line of
 * `badge('off')`). The body runs nearly corner to corner, so a slash cut back around it had no tails left
 * outside; instead everything is cut back around the slash with the badge gap, as bell-off (`cutBase`). The
 * tuning lines go where the cut leaves only crumbs. No solid.
 */
export default defineIcon({
  id: 'radio-off',
  tier: 'rich',
  tags: ['radio', 'off', 'muted', 'no signal', 'disabled', 'broadcast'],
  category: 'media',
  parts: (ctx) => {
    const { antenna, body, speaker, tuning } = radioParts(ctx);
    const cut = (pt: { elements: readonly unknown[] }) => cutBase(ctx, pt.elements as Element[]);
    const tuned = cut(tuning);
    return {
      antenna: part(cut(antenna)),
      body: part(cut(body)),
      speaker: part(cut(speaker)),
      ...(tuned.length ? { tuning: part(tuned) } : {}),
      off: part([offSlash(ctx)]),
    };
  },
});
