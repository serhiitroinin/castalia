import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { playTriangle } from './play.ts';

/**
 * The list: a full row at y 5.75, then two short rows at y 11.75 and 17.75 ending at x 9, leaving the
 * bottom-right slot (x 13.75–21.5, y 9.75–19.75) for a mark. Rows 6 apart; the short rows end two strokes (16px) before the mark.
 */
export const ROWS = { left: 3.25, right: 20.75, short: 9, ys: [5.75, 11.75, 17.75] } as const;
/** Centre of the mark slot. */
export const SLOT = { x: 17.5, y: 14.75 } as const;

export function playlistRows({ p }: Ctx) {
  const [a, b, c] = ROWS.ys;
  return part([
    line(p(ROWS.left, a), p(ROWS.right, a)),
    line(p(ROWS.left, b), p(ROWS.short, b)),
    line(p(ROWS.left, c), p(ROWS.short, c)),
  ]);
}

/** Playlist: three list rows with the soft play triangle (10 across) beside the short ones. Solid: triangle filled. */
export default defineIcon({
  id: 'playlist',
  tier: 'standard',
  tags: ['queue', 'tracks', 'songs', 'music', 'list', 'media'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const k = 10 / 14;
    const base = 13.75;
    return {
      rows: playlistRows(ctx),
      play: part([playTriangle(ctx, base, SLOT.y, k, 1, { fill: true })]),
    };
  },
});
