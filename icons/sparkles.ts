import { defineIcon, line, part, path } from '@castalia/dsl';
import { pulse } from './_motion.ts';

const V = { cx: 11.25, cy: 12.75, R: 7.5, k: 1.5, sx: 18.75, sy: 5.25, sr: 2.25 } as const;

/**
 * One dominant four-point star with concave sides and a small twinkle at the top-right, so the pair
 * reads as one sparkle and its glint, not two gems. Every tip and the twinkle's centre sit on 16px
 * pixel centres (0.75 + 1.5k), so the points stay sharp and the counter stays open at 16px. The sides
 * pull in (control 1.5 from the centre, one whole pixel at 16px): enough waist that the outline
 * keeps an open counter at 16px, still concave enough that the star never reads as a diamond. The twinkle's arms are 2.25
 * long, so at 16px it is a full five-pixel cross, not a pinprick; its ends touch the live-area edge
 * (ink 2.125 / 21.875), the furthest out it can sit, which keeps two clear pixels to the star's tips.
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
