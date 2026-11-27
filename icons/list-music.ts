import { defineIcon, dot, line, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { cornerRows } from './_rows.ts';

/**
 * A small eighth note for the corner (UI units): a filled head (r 1.75) at (16, 19.5), its stem rising flush
 * with the head's right side to 14.25, and eighth-note's flag at about half size swinging out and down to the right.
 */
function smallNote(ctx: Ctx): Element[] {
  const { p, s, stroke } = ctx;
  const hx = 16;
  const hy = 19.5;
  const r = 1.75;
  const sx = hx + r - stroke / s(1) / 2;
  const top = 14.25;
  const flag = `M${sx} ${top}C${sx + 0.25} ${top + 1.75} ${sx + 3.5} ${top + 1.75} ${sx + 3} ${top + 4.5}`;
  return [dot(p(hx, hy), s(r)), line(p(sx, hy), p(sx, top)), path(transformPath(flag, { scale: s(1) }))];
}

/** List-music: the list family's three rows (list-plus's) with a small eighth note in the corner. No solid. */
export default defineIcon({
  id: 'list-music',
  tier: 'lean',
  tags: ['playlist', 'queue', 'songs', 'tracks', 'music', 'list'],
  category: 'text-editing',
  parts: (ctx) => cornerRows(ctx, smallNote(ctx)),
});
