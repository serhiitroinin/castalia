import { defineIcon, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { cutBase, cutSlash } from './_cut.ts';
import { captionBox, captionRows } from './subtitles.ts';

/**
 * Subtitles off: subtitles exactly as drawn (caption box, two centred caption rows) crossed by the `off`
 * slash (full diagonal, the line of `badge('off')`). The slash runs out past both corners and the box is cut
 * back around it with the badge gap, as camera-off's body is. The caption rows stay whole on top: the slash
 * passes behind them, cut back with the badge gap as candy-off (`cutSlash`). No solid.
 */
export default defineIcon({
  id: 'subtitles-off',
  tier: 'standard',
  tags: ['captions off', 'no subtitles', 'transcript', 'video', 'disabled', 'accessibility'],
  category: 'media',
  parts: (ctx) => {
    const rows = captionRows(ctx);
    return {
      box: part(cutBase(ctx, [captionBox(ctx)])),
      rows: part(rows),
      off: part(cutSlash(ctx, rows)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'hide')] },
});
