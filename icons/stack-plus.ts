import { defineIcon, part, type Element } from '@castalia/dsl';
import { badgeGap, badgePart, cornerGlyph } from './_badge.ts';
import { clearOf } from './camera.ts';
import { layers } from './layers.ts';

/**
 * Stack-plus: layers.ts's three sheets with `_badge`'s corner plus (the rulebook badge, bottom right). The chevron
 * edges under the top sheet are cut back the badge gap clear of the plus, as filter-plus cuts its funnel; the top
 * sheet stays whole. No solid.
 */
export default defineIcon({
  id: 'stack-plus',
  tier: 'standard',
  tags: ['add layer', 'new layer', 'layers', 'stack', 'insert', 'plus'],
  category: 'design',
  parts: (ctx) => {
    const { top, edges } = layers(ctx);
    const glyph = cornerGlyph(ctx, 'plus');
    return {
      top,
      edges: part(clearOf(ctx, edges.elements as Element[], glyph, badgeGap(ctx))),
      badge: badgePart(ctx, 'plus', glyph),
    };
  },
});
