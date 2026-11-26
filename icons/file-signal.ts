import { arc, defineIcon, dot, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, markedFile, placeOnSheet } from './file-check.ts';

/**
 * The signal mark authored about (12, 12) at full size (UI units): a source dot at (12, 16) under two
 * concentric arcs opening upward, r 4 and 8, each a quarter turn (225°–315°), as broadcast waves.
 */
function signal(ctx: Ctx, c: Vec, f: number): Element[] {
  const { p, s } = ctx;
  const at = (x: number, y: number) => p(c[0] + (x - 12) * f, c[1] + (y - 12) * f);
  return [dot(at(12, 16)), arc(at(12, 16), s(4 * f), 225, 315), arc(at(12, 16), s(8 * f), 225, 315)];
}

/**
 * At 16 two waves don't fit: a stroke of counter between dot, arc and arc needs an outer radius of 9, and
 * the open area holds 7. One wave instead, r 4.5 (a stroke clear of the dot), a little wider (100°).
 */
function signal16({ p, s }: Ctx): Element[] {
  const c: Vec = [12, 17.5];
  return [dot(p(...c)), arc(p(...c), s(4.5), 220, 320)];
}

/**
 * File-signal: the sheet with broadcast waves (a dot under two arcs) in the open area, as large as the room
 * allows; left of the fold the mark may rise. One wave at 16. No solid.
 */
export default defineIcon({
  id: 'file-signal',
  tier: 'standard',
  tags: ['document', 'wireless', 'broadcast', 'connection', 'online', 'stream'],
  category: 'files',
  parts: (ctx) => {
    if (is16(ctx)) return markedFile(ctx, signal16(ctx), [12, 15]);
    const { c, f } = placeOnSheet(ctx, (q, g) => signal(ctx, q, g), { hi: 1, lo: 0.5, enough: 0.85, top: 10, left: 10 });
    return markedFile(ctx, signal(ctx, c, f), c);
  },
});
