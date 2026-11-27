import { defineIcon } from '@castalia/dsl';
import { BOARD, board, HEADER } from './layout.ts';

/** Sidebar's divider (UI units): 7.5 in from the left wall, a touch over a third, so the column reads wider than the bar. */
const SIDEBAR = 10.5;

/**
 * Panels-top-left: layout.ts's board with a header bar across the top (`HEADER`, 5 deep) and, under it, a sidebar
 * on the left: a title bar over a navigation column, the main area left open. No solid.
 */
export default defineIcon({
  id: 'panels-top-left',
  tier: 'standard',
  tags: ['header', 'sidebar', 'top bar', 'layout', 'panels', 'navigation'],
  category: 'layout',
  parts: (ctx) => {
    const { x0, x1, y1 } = BOARD;
    return board(ctx, [
      [x0, HEADER, x1, HEADER],
      [SIDEBAR, HEADER, SIDEBAR, y1],
    ]);
  },
});
