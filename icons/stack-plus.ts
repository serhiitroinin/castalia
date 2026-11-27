import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { BADGE, BADGE_ARM, badgeGlyph, is16 } from './heart-plus.ts';
import { layers } from './layers.ts';

/** The plus: heart-plus's (arms 2.75 at the badge); at 16 pulled in to arm 2.25 about (18.25, 18.25) so the snapped ink stays in the live area. */
function plus(ctx: Ctx): Element[] {
  if (!is16(ctx)) return badgeGlyph(ctx, 'plus');
  const { p } = ctx;
  const [x, y] = [BADGE[0] - 0.25, BADGE[1] - 0.25];
  const a = BADGE_ARM - 0.5;
  return [line(p(x - a, y), p(x + a, y)), line(p(x, y - a), p(x, y + a))];
}

/**
 * Stack-plus: layers.ts's three sheets with circle-plus's mark at the badge (heart-plus's plus, bottom right). The
 * chevron edges under the top sheet are cut back the badge gap (or a stroke, where wider) clear of the plus, as
 * filter-plus cuts its funnel; the top sheet stays whole. No solid.
 */
export default defineIcon({
  id: 'stack-plus',
  tier: 'standard',
  tags: ['add layer', 'new layer', 'layers', 'stack', 'insert', 'plus'],
  category: 'design',
  parts: (ctx) => {
    const { top, edges } = layers(ctx);
    const glyph = plus(ctx);
    return {
      top,
      edges: part(clearOf(ctx, edges.elements as Element[], glyph, Math.max(ctx.grid.badge.gap, ctx.stroke))),
      badge: part(glyph),
    };
  },
});
