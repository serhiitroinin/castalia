import { defineIcon, part } from '@castalia/dsl';
import { lensRing, type Lens } from './search-plus.ts';
import { SHIELD_MARK_Y, shieldOutline } from './shield.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = (stroke: number): boolean => stroke > 2;

/**
 * search's magnifier shrunk into the shield (UI units): ring r 3 (2.75 at 16, so the glass stays open) a touch up
 * and left of the shield's mark centre, the 45° handle out to the lower right, stopping two strokes short of the
 * shield's narrowing sides.
 */
const lens = (k: number): Lens =>
  is16(k)
    ? { c: [11.25, SHIELD_MARK_Y - 1], r: 2.75, tip: 14.5 }
    : { c: [11.25, SHIELD_MARK_Y - 1], r: 3, tip: 15 };

/** Shield-search: the shield holding a small magnifier (search-plus's `lensRing`). No solid. */
export default defineIcon({
  id: 'shield-search',
  tier: 'standard',
  tags: ['security', 'scan', 'search', 'audit', 'inspect', 'protection'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const L = lens(stroke / s(1));
    return {
      shield: part([shieldOutline(ctx)], { origin: p(12, SHIELD_MARK_Y) }),
      lens: part(lensRing(ctx, L), { origin: p(...L.c) }),
    };
  },
});
