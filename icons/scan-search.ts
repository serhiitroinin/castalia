import { defineIcon, part, type Element } from '@castalia/dsl';
import search from './search.ts';
import { cornersPart, framed } from './scan.ts';

/**
 * Scan-search: scan's brackets around search's magnifier shrunk to 0.6 (`framed`), centred, the lens
 * highlight dropped. No solid.
 */
export default defineIcon({
  id: 'scan-search',
  tier: 'standard',
  tags: ['search', 'scanner', 'magnifier', 'find', 'lookup', 'inspect'],
  category: 'security',
  parts: (ctx) => {
    const lens = (search.parts({ ...ctx, solid: false }).lens as { elements: Element[] }).elements.filter((el) => el.kind !== 'path');
    return {
      corners: cornersPart(ctx),
      search: part(framed(ctx, lens, 0.6, [12.5, 12.5], [12, 12]), { origin: ctx.p(12, 12) }),
    };
  },
});
