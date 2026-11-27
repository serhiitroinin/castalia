import { defineIcon } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The base square: square-check's box (square-arrow-right's `arrowBox`, 3–21, reach 5), empty. Every boxed icon
 * in the set (square-check, square-arrow-*, square-chevron-*, help-square) is this box with a mark in it.
 * Solid: filled.
 */
export default defineIcon({
  id: 'square',
  tier: 'lean',
  tags: ['shape', 'box', 'checkbox', 'unchecked', 'stop', 'geometry'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ box: arrowBox(ctx) }),
});
