import { defineIcon, part, polarPoints, smoothClosed } from '@castalia/dsl';
import { filledHalf } from './contrast.ts';

/** Eight soft rays as one continuous curve: r(θ) = valley + depth·((1 + cos 8θ) / 2)², θ = 0 up. Narrow points, round valleys. */
const burst =
  (valley: number, depth: number) =>
  (theta: number): number =>
    valley + depth * ((1 + Math.cos(8 * theta)) / 2) ** 2;

/**
 * Screen brightness: a soft eight-pointed sun (one closed curve, like gear's wheel) with contrast's filled
 * right half inside, a stroke clear of the valleys. Per size so the points stay on the circle keyline:
 * valley 7 / 7.1 / 7.2 and depth 1.9 / 2 / 2.1 at 16 / 20 / 24. No solid (research/concepts.json).
 */
const sunFor = (k: number) => (k > 2 ? { valley: 7, depth: 1.9 } : k > 1.6 ? { valley: 7.1, depth: 2 } : { valley: 7.2, depth: 2.1 });

export default defineIcon({
  id: 'brightness',
  tier: 'standard',
  tags: ['light', 'screen', 'display', 'sun', 'adjust', 'level'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const { valley, depth } = sunFor(k);
    return {
      sun: part([smoothClosed(polarPoints(p(12, 12), (t) => s(burst(valley, depth)(t)), 96))], { origin: p(12, 12) }),
      half: part(filledHalf(ctx, valley - 1.5 * k)),
    };
  },
});
