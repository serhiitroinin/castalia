import { defineIcon, part, path, transformPath, type Vec } from '@castalia/dsl';
import { leafShape } from './leaf.ts';

/**
 * The V (UI units, centrelines): the left arm a long curve down from the top left to a soft point at the foot,
 * the right arm a shorter curve up into the leaf's base.
 */
const V = 'M3.25 3.75C6.75 8.25 9.5 14.25 11 21C11.75 17 12.75 13.75 14.75 11';
/** The leaf: leaf.ts's lens, base where the right arm ends, tip up at the top right. */
const BASE: Vec = [14.75, 11];
const TIP: Vec = [21, 3];

/**
 * Vegan: a V whose right arm grows into a leaf, the V a stroke and the leaf leaf.ts's shape (round base, pointed
 * tip) without the midrib or stem, so it reads as a letter, not as leaf. No solid.
 */
export default defineIcon({
  id: 'vegan',
  tier: 'standard',
  tags: ['plant based', 'vegetarian', 'diet', 'herbivore', 'v', 'green'],
  category: 'food',
  parts: (ctx) => ({
    v: part([path(transformPath(V, { scale: ctx.s(1) }))], { origin: ctx.p(11, 21) }),
    leaf: part([leafShape(ctx, BASE, TIP, 3)], { origin: ctx.p(...BASE) }),
  }),
});
