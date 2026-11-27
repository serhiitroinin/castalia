import { defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { rune, type RunePlace } from './bluetooth.ts';
import { clearOf } from './camera.ts';

/**
 * Where the rune and the magnifier go (UI units). The rune steps up and left at 0.8 (stem x 7.5, middle
 * y 10) so book-search's magnifier sits at its own badge spot bottom right with the bottom chevron whole.
 * `clearOf` keeps the badge gap should a size's snapping bring the two closer; at every size today nothing is cut.
 */
const AT: RunePlace = { x: 7.5, y: 10, f: 0.8 };
const LENS: { c: Vec; tip: number } = { c: [17.25, 17.25], tip: 21.25 };

/**
 * Bluetooth searching: the rune with a magnifier badge bottom right, looking for devices to pair.
 * A wireless mark: glyph, no solid.
 */
export default defineIcon({
  id: 'bluetooth-searching',
  tier: 'standard',
  glyph: true,
  tags: ['bluetooth', 'scanning', 'discover', 'pairing', 'wireless', 'search'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { p } = ctx;
    const lens = magnifier(ctx, LENS.c, LENS.tip);
    const gap = ctx.grid.badge.gap;
    return {
      rune: part(clearOf(ctx, [rune(ctx, AT)], lens, gap), { origin: p(AT.x, AT.y) }),
      badge: part(lens, { origin: p(...LENS.c) }),
    };
  },
});
