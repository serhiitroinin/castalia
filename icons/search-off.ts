import { defineIcon, line, part } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { lensRing, SEARCH_LENS } from './search-plus.ts';

/**
 * Search-off: search's magnifier (ring r 7 at 10.5, handle to 20.5) crossed by bell-off's `off` slash, from the
 * padding edge plus half a stroke, but turned to run bottom left to top right through the lens centre: bell-off's
 * top-left slash lies exactly on the handle's axis and would swallow it. The ring is cut back around the slash
 * with the badge gap (`clearOf`); the handle stays whole. The highlight goes: the cut left a stray stub of it.
 * No solid.
 */
export default defineIcon({
  id: 'search-off',
  tier: 'lean',
  tags: ['magnifier', 'search disabled', 'no search', 'find', 'lookup', 'slash'],
  category: 'actions',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const [cx, cy] = p(...SEARCH_LENS.c);
    const slash = line([a, cx + cy - a], [cx + cy - a, a]);
    return {
      lens: part(clearOf(ctx, lensRing(ctx, SEARCH_LENS), [slash])),
      off: part([slash]),
    };
  },
});
