import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { hookArrow } from './undo.ts';

/** undo mirrored: head right along the top, tail curling down on the left. A direction glyph: no solid. */
export default defineIcon({
  id: 'redo',
  tier: 'lean',
  glyph: true,
  tags: ['redo', 'repeat', 'again', 'forward', 'history', 'edit'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(hookArrow(ctx, 1)) }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
