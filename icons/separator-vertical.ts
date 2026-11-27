import { defineIcon } from '@castalia/dsl';
import { separator } from './separator-horizontal.ts';

/** Separator-vertical: separator-horizontal turned a quarter, a full-height rule between a block left and a block right. No solid. */
export default defineIcon({
  id: 'separator-vertical',
  tier: 'lean',
  tags: ['divider', 'vertical rule', 'column', 'split', 'section break', 'separator'],
  category: 'text-editing',
  parts: (ctx) => separator(ctx, true),
});
