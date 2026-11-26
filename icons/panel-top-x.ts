import { defineIcon } from '@castalia/dsl';
import { is16, panel } from './panel-left.ts';

/**
 * panel-left's frame with the strip along the top, deepened to 0.45 (0.4 at 16) so it reads as a panel rather than a
 * title bar (an x under a thin top bar read as "close window"), and circle-x's x in the main area: close the panel.
 * The x runs 1.5 at 16 to stay clear of the divider in the shallower main area. No solid.
 */
export default defineIcon({
  id: 'panel-top-x',
  tier: 'lean',
  tags: ['header', 'hide', 'dismiss', 'collapse', 'drawer', 'top'],
  category: 'navigation',
  parts: (ctx) => panel(ctx, 'top', 'x', { share: is16(ctx) ? 0.4 : 0.45, ...(is16(ctx) ? { xRun: 1.5 } : {}) }),
});
