import { defineIcon, part } from '@castalia/dsl';
import { crescentFill, vennRings } from './intersect.ts';

/**
 * Exclude: intersect's two rings with both crescents filled (nested crescents, as intersect's nested lenses)
 * and the shared lens left hollow: everything but the overlap. No solid.
 */
export default defineIcon({
  id: 'exclude',
  tier: 'standard',
  tags: ['xor', 'shape', 'boolean', 'difference', 'venn', 'combine'],
  category: 'text-editing',
  parts: (ctx) => ({ rings: part(vennRings(ctx)), fill: part([crescentFill(ctx)]) }),
});
