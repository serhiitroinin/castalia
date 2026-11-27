import { defineIcon, part, type Ctx, type Element } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { lensRing, SEARCH_LENS } from './search-plus.ts';

/** search's magnifier mirrored left to right (lens at 13.5, 10.5, handle down to the left). */
function mirroredLens(ctx: Ctx): Element[] {
  const m = (x: number): number => ctx.grid.viewBox - x;
  return lensRing(ctx, SEARCH_LENS).map((el): Element => {
    if (el.kind === 'circle') return { ...el, c: [m(el.c[0]), el.c[1]] };
    if (el.kind === 'line') return { ...el, a: [m(el.a[0]), el.a[1]], b: [m(el.b[0]), el.b[1]] };
    return el;
  });
}

/**
 * Search-off: search's magnifier (ring r 7, handle to 20.5) crossed by the `off` slash (full TLBR diagonal,
 * the line of `badge('off')`). On search the handle lies on that diagonal and the slash would swallow it, so
 * the magnifier is mirrored (handle down to the left): the slash
 * then crosses the lens, which is cut back around it with the badge gap (bell-off), and the handle stays whole.
 * The highlight goes. No solid.
 */
export default defineIcon({
  id: 'search-off',
  tier: 'lean',
  tags: ['magnifier', 'search disabled', 'no search', 'find', 'lookup', 'slash'],
  category: 'actions',
  parts: (ctx) => {
    const [cx, cy] = ctx.p(...SEARCH_LENS.c);
    return {
      lens: part(cutBase(ctx, mirroredLens(ctx)), { origin: [ctx.grid.viewBox - cx, cy] }),
      off: part([offSlash(ctx)]),
    };
  },
});
