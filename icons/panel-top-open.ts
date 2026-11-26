import { defineIcon } from '@castalia/dsl';
import { is16, panel } from './panel-left.ts';

/**
 * panel-left's frame with the strip along the top, deepened to 0.45 (0.4 at 16, so the chevron clears the divider)
 * so it reads as a panel rather than a window title bar, and the chevron in the main area pointing down, away from
 * the strip: the top panel opens. No solid.
 */
export default defineIcon({
  id: 'panel-top-open',
  tier: 'lean',
  tags: ['header', 'expand', 'show', 'reveal', 'drawer', 'top'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'top', 'open', { share: is16(ctx) ? 0.4 : 0.45 }),
});
