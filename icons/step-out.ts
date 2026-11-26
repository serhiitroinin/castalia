import { defineIcon } from '@castalia/dsl';
import { stepArrow } from './step-into.ts';

/** Debugger step out: an arrow leaving the statement ring upward, then bending off to the right. No solid. */
export default defineIcon({
  id: 'step-out',
  tier: 'standard',
  glyph: true,
  tags: ['debug', 'debugger', 'step', 'out', 'exit', 'return', 'code'],
  category: 'arrows',
  parts: (ctx) => stepArrow(ctx, false),
});
