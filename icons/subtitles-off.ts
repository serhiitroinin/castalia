import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { captionBox, captionRows } from './subtitles.ts';

/**
 * Subtitles off: subtitles exactly as drawn (caption box, two centred caption rows) crossed by the `off`
 * slash (full diagonal, the line of `badge('off')`). The slash runs out past both corners and the box is cut
 * back around it with the badge gap, as camera-off's body is. The caption rows stay whole on top: the slash
 * passes behind them, cut back a stroke further than the badge gap so the text reads clear of it. No solid.
 */
export default defineIcon({
  id: 'subtitles-off',
  tier: 'standard',
  tags: ['captions off', 'no subtitles', 'transcript', 'video', 'disabled', 'accessibility'],
  category: 'media',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const full = line([a, a], [b, b]);
    const rows = captionRows(ctx);
    return {
      box: part(clearOf(ctx, [captionBox(ctx)], [full])),
      rows: part(rows),
      slash: part(clearOf(ctx, [full], rows, stroke / ctx.s(1) > 2 ? grid.badge.gap : grid.badge.gap + stroke)),
    };
  },
  motion: { recipes: [drawOn(['slash'], 'state', 'hide')] },
});
