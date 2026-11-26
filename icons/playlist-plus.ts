import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { playlistRows, SLOT } from './playlist.ts';

/** Plus arms: circle-plus's 4, trimmed to 3.5 so they clear the short rows by two strokes at 16px. */
const ARM = markArm - 0.5;

/**
 * Add to playlist: playlist's three rows with a plus in the play mark's slot (same rows, the mark swapped),
 * so the pair reads as one family. No solid.
 */
export default defineIcon({
  id: 'playlist-plus',
  tier: 'standard',
  tags: ['add to playlist', 'queue', 'add', 'songs', 'music', 'list'],
  category: 'media',
  parts: (ctx) => {
    const { p } = ctx;
    const cx = SLOT.x - 0.25;
    const cy = SLOT.y + 0.5;
    return {
      rows: playlistRows(ctx),
      plus: part([line(p(cx - ARM, cy), p(cx + ARM, cy)), line(p(cx, cy - ARM), p(cx, cy + ARM))]),
    };
  },
});
