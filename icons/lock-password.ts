import { defineIcon, dot, part } from '@castalia/dsl';
import { LOCK, lockParts, type PadlockSpec } from './lock.ts';

/** lock's padlock with no keyhole: its wide body carries the three password dots instead. */
const SPEC: PadlockSpec = { ...LOCK, keyhole: 'none' };

/**
 * Lock-password: lock's padlock (`padlock`) with three masked-password dots across the body in place of the
 * keyhole, 4.5 apart so they stay apart at 16. No solid.
 */
export default defineIcon({
  id: 'lock-password',
  tier: 'standard',
  tags: ['password', 'passcode', 'pin', 'padlock', 'credentials', 'login'],
  category: 'security',
  parts: (ctx) => {
    const { p } = ctx;
    const y = (SPEC.t + SPEC.b) / 2;
    return {
      ...lockParts(ctx, { spec: SPEC }),
      dots: part([7.5, 12, 16.5].map((x) => dot(p(x, y))), { origin: p(12, y) }),
    };
  },
});
