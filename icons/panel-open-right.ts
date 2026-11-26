import { defineIcon } from '@castalia/dsl';
import { is16, panel } from './panel-left.ts';

/**
 * panel-right with the strip deepened to 0.45 (0.5 at 16, for room) and the chevron inside it, pointing left out of the strip toward the
 * main area: the right panel opens. A chevron alone in the main area read as "back"; inside the strip it belongs to
 * the panel. 0.5 at 16 so it clears the divider. No solid.
 */
export default defineIcon({
  id: 'panel-open-right',
  tier: 'lean',
  tags: ['sidebar', 'expand', 'show', 'reveal', 'drawer', 'right'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'right', 'open', { share: is16(ctx) ? 0.5 : 0.45, at: 'strip', chevronScale: is16(ctx) ? 0.5 : 0.7 }),
});
