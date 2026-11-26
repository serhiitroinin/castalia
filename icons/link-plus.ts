import { defineIcon, elementGeometry, geometry as G, line, modifierGlyph, part, path, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { LINK, linkU, turn45 } from './link.ts';

/**
 * link.ts's chain (both links and the bar) with a corner modifier `glyph`, cut back wherever it comes
 * within the badge gap (a stroke at 16, where that is wider) of the glyph's ink, via camera's `clearOf`,
 * as file-check's badgedFile. The chain runs bottom-left to top-right, so the bottom-right badge sits in
 * the open corner and only trims the links' arm ends beside the bar. The glyph's strokes ship as one path
 * (chain 3 + badge 1 keeps the lean budget of 4).
 */
export function badgedLink(ctx: Ctx, glyph: readonly Element[]) {
  const { p } = ctx;
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  const chain = [linkU(ctx, -1), line(p(...turn45(0, LINK.bar)), p(...turn45(0, -LINK.bar))), linkU(ctx, 1)];
  return {
    chain: part(clearOf(ctx, chain, glyph, gap), { origin: p(12, 12) }),
    badge: part([path(G.subpathsToD(glyph.flatMap((g) => elementGeometry(g, ctx.grid))))]),
  };
}

/** Link-plus: the chain with the rulebook plus at the corner badge (18 18, arms 3). No solid. */
export default defineIcon({
  id: 'link-plus',
  tier: 'lean',
  tags: ['link', 'chain', 'hyperlink', 'url', 'insert', 'plus'],
  category: 'actions',
  parts: (ctx) => badgedLink(ctx, modifierGlyph('plus', ctx.grid)),
});
