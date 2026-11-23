import { defineIcon, part, path } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Four-point star with concave sides, plus a small one at the top-right. The small star is
 * large (R 3.75) and less pinched (k/R 0.33) so its counter stays open at 16px; the big one is
 * more pinched (k/R 0.16) so it reads as a sparkle, not a gem. The small star sits low enough
 * that its mitred top tip (the signature) clears the live area at UI and Display, with at least
 * 1.5 of ink gap to the big star. Loop: they twinkle in turn.
 */
export default defineIcon({
  id: 'sparkles',
  tier: 'standard',
  tags: ['ai', 'magic', 'new', 'shine', 'generate', 'auto'],
  category: 'status',
  solid: true,
  parts: ({ s }) => {
    const n = (v: number): number => s(v);
    const star = (cx: number, cy: number, R: number, k: number): string =>
      `M${n(cx)} ${n(cy - R)}Q${n(cx + k)} ${n(cy - k)} ${n(cx + R)} ${n(cy)}Q${n(cx + k)} ${n(cy + k)} ${n(cx)} ${n(cy + R)}` +
      `Q${n(cx - k)} ${n(cy + k)} ${n(cx - R)} ${n(cy)}Q${n(cx - k)} ${n(cy - k)} ${n(cx)} ${n(cy - R)}Z`;
    return {
      big: part(path(star(9.25, 14.75, 6.25, 1), { fill: true })),
      small: part(path(star(17.25, 7.75, 3.75, 1.25), { fill: true })),
    };
  },
  motion: { recipes: [pulse(['big', 'small'], 'scale', 'twinkle')] },
});
