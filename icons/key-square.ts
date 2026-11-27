import { defineIcon, part } from '@castalia/dsl';
import { keyShape, type KeySpec } from './key.ts';
import { arrowBox } from './square-arrow-right.ts';

/** A small ring-bowed key across the box: ring r 2.5 low left, one tooth (the box leaves no room for two). */
const BOXED: KeySpec = { bow: { kind: 'round', r: 2.5 }, c: [10, 14], tip: [16, 8], tooth: 2.5 };

/** Key-square: square's rounded box (arrowBox) with a small key (key's `keyShape`) on the diagonal. No solid. */
export default defineIcon({
  id: 'key-square',
  tier: 'standard',
  tags: ['password', 'access', 'credentials', 'square', 'login', 'secret'],
  category: 'security',
  parts: (ctx) => {
    const { bow, blade } = keyShape(ctx, BOXED);
    return { box: arrowBox(ctx), key: part([...bow, ...blade], { origin: ctx.p(12, 12) }) };
  },
});
