import { defineIcon, line, part, path } from '@castalia/dsl';
import { pulse } from './_motion.ts';

const V = { cx: 11.25, cy: 12.75, R: 7.5, k: 0.75, sx: 18.75, sy: 5.25, sr: 1.875 } as const;

/**
 * One dominant four-point star with concave sides and a small twinkle at the top-right, so the pair
 * reads as one sparkle and its glint, not two gems. Every tip and the twinkle's centre sit on 16px
 * pixel centres (0.75 + 1.5k), so the points stay sharp and the counter stays open at 16px. The sides
 * pull in hard (control 0.75 from the centre) so the star never reads as a diamond, and the twinkle's
 * arms are 1.875 long so it keeps a clear gap from the star's tips and the canvas edge.
 * The twinkle's top end carries the squared signature. Loop: they twinkle in turn.
 */
export default defineIcon({
  id: 'sparkles',
  tier: 'standard',
  tags: ['ai', 'magic', 'new', 'shine', 'generate', 'auto'],
  category: 'status',
  solid: true,
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const star = (cx: number, cy: number, R: number, k: number): string =>
      `M${n(cx)} ${n(cy - R)}Q${n(cx + k)} ${n(cy - k)} ${n(cx + R)} ${n(cy)}Q${n(cx + k)} ${n(cy + k)} ${n(cx)} ${n(cy + R)}` +
      `Q${n(cx - k)} ${n(cy + k)} ${n(cx - R)} ${n(cy)}Q${n(cx - k)} ${n(cy - k)} ${n(cx)} ${n(cy - R)}Z`;
    const { cx, cy, R, k, sx, sy, sr } = V;
    return {
      big: part(path(star(cx, cy, R, k), { fill: true })),
      small: part([line(p(sx, sy - sr), p(sx, sy + sr)), line(p(sx - sr, sy), p(sx + sr, sy))]),
    };
  },
  motion: { recipes: [pulse(['big', 'small'], 'scale', 'twinkle')] },
});
