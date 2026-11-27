import { defineIcon, part } from '@castalia/dsl';
import { cornerRows } from './_rows.ts';
import { playTriangle } from './play.ts';

/**
 * Playlist's mark slot (UI units): centred between the lower two rows (y 12 and 19) and a quarter in from the right
 * edge, where playlist's triangle and playlist-plus's plus sit. Larger than the list-* corner badge, so a playlist
 * reads as a list led by its media mark, not a list with a modifier.
 */
export const SLOT = { x: 17.25, y: 15.5 } as const;

/** Playlist: the list family's three rows, the lower two cut short around the soft play triangle (10 across). Solid: triangle filled. */
export default defineIcon({
  id: 'playlist',
  tier: 'standard',
  tags: ['queue', 'tracks', 'songs', 'music', 'list', 'media'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const k = 10 / 14;
    const base = 13.75;
    const { rows, mark } = cornerRows(ctx, [playTriangle(ctx, base, SLOT.y, k, 1, { fill: true })]);
    return { rows, play: mark };
  },
});
