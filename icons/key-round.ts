import { defineIcon } from '@castalia/dsl';
import { KEY, keyParts, type KeySpec } from './key.ts';

/** key's blade on a ring bow (r 5), a touch further out so the ring keeps the key's span. */
const ROUND: KeySpec = { ...KEY, bow: { kind: 'round', r: 5 }, c: [7.75, 15.25] };

/** Key-round: key (`keyShape`) with a round bow in place of the squarish one, its hole from 20px. No solid. */
export default defineIcon({
  id: 'key-round',
  tier: 'standard',
  tags: ['password', 'access', 'unlock', 'credentials', 'login', 'secret'],
  category: 'security',
  parts: (ctx) => keyParts(ctx, ROUND),
});
