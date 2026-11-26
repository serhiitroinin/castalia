import { defineIcon, part } from '@castalia/dsl';
import { panes } from './split-horizontal.ts';

/** split-horizontal's two panes, stacked: a split view in two rows. */
export default defineIcon({
  id: 'split-vertical',
  tier: 'standard',
  tags: ['split view', 'rows', 'stacked', 'dual pane', 'layout', 'divide'],
  category: 'layout',
  parts: (ctx) => ({ panes: part(panes(ctx, true)) }),
});
