import { defineIcon } from '@castalia/dsl';
import { cellRows } from './align-top.ts';

/** Align bottom: align-top's cell with its text rows pushed to the bottom edge. Outline only. */
export default defineIcon({
  id: 'align-bottom',
  tier: 'lean',
  tags: ['flush bottom', 'vertical alignment', 'bottom edge', 'cell', 'layout', 'arrange'],
  category: 'text-editing',
  parts: (ctx) => cellRows(ctx, 'bottom'),
});
