import { defineIcon, dot, line, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { cornerRows } from './_rows.ts';

/**
 * list-music's small eighth note (filled head r 1.75, stem flush with the head's right side, half-size flag
 * swinging out and down to the right), raised to the upper right (head at 16.25 10.25, stem to 3.75) so it stands
 * above the corner plus.
 */
function upperNote({ p, s, stroke }: Ctx): Element[] {
  const [hx, hy, r, top] = [16.25, 10.25, 1.75, 3.75];
  const sx = hx + r - stroke / s(1) / 2;
  const flag = `M${sx} ${top}C${sx + 0.25} ${top + 1.75} ${sx + 3.5} ${top + 1.75} ${sx + 3} ${top + 4.5}`;
  return [dot(p(hx, hy), s(r)), line(p(sx, hy), p(sx, top)), path(transformPath(flag, { scale: s(1) }))];
}

/**
 * Add to playlist: the list family's three rows (`cornerRows`) with a music note over the rulebook plus (`_badge.ts`,
 * 18 18) down the right side; every row is cut short to clear the pair. The plus alone in the corner made it
 * list-plus; the note is what says playlist (as list-music). No solid.
 */
export default defineIcon({
  id: 'playlist-plus',
  tier: 'standard',
  tags: ['add to playlist', 'queue', 'add', 'songs', 'music', 'list'],
  category: 'media',
  parts: (ctx) => {
    const { rows, mark } = cornerRows(ctx, [...upperNote(ctx), ...cornerGlyph(ctx, 'plus')]);
    return { rows, plus: mark };
  },
});
