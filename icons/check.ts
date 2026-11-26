import { defineIcon, part, polyline } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The check, in UI units around (12, 12): a 45° short leg into a soft heel (squircle reach), then a
 * longer, slightly steeper leg up to the right. `square-check` draws the same points scaled down.
 */
export const checkPoints = [
  [4.5, 12.5],
  [9.5, 17.5],
  [19.5, 6.5],
] as const;

/** `checkPoints` scaled by `k` about (12, 12), in UI units. */
export const scaledCheck = (k: number): [number, number][] =>
  checkPoints.map(([x, y]) => [12 + (x - 12) * k, 12 + (y - 12) * k]);

/** Bare check glyph. The heel is a reach-1.5 squircle joint, not a sharp mitre. No solid. */
export default defineIcon({
  id: 'check',
  tier: 'lean',
  glyph: true,
  tags: ['done', 'tick', 'checkmark', 'confirm', 'complete', 'ok'],
  category: 'actions',
  parts: ({ p, s }) => {
    const [a, b, c] = checkPoints;
    return {
      check: part([polyline([p(...a), [...p(...b), s(1.5)], p(...c)])]),
    };
  },
  motion: { recipes: [pop(['check'], 'state', 'confirm')] },
});
