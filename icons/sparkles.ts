import { defineIcon, part, path } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** Four-point star with concave sides, plus a small one at the top-right. Loop: they twinkle in turn. */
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
      big: part(path(star(9.75, 14.25, 6.75, 1.375), { fill: true })),
      small: part(path(star(17.75, 6.25, 3.25, 0.625), { fill: true })),
    };
  },
  motion: { recipes: [pulse(['big', 'small'], 'scale', 'twinkle')] },
});
