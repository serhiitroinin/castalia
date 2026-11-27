import { circle, defineIcon, part, polarPoints, smoothClosed } from '@castalia/dsl';

/**
 * The white (UI units, centrelines): a soft wobbly round about (12, 12), r 8.55 ± 0.9 (uneven soft lobes, three and four
 * round, mixed), so it reads as spread egg white, not a plate. The yolk sits in the middle, r 3, at least 4.5
 * clear of the white everywhere so the gap holds at 16px.
 */
const C = [12, 12] as const;
const white = (t: number): number => 8.55 + 0.4 * Math.cos(3 * t + 0.4) + 0.35 * Math.cos(4 * t + 2.1) + 0.2 * Math.cos(t);
const YOLK = { c: [12, 12], r: 3 } as const;

/**
 * Egg-fried: a fried egg from above, a wobbly white round a round yolk (egg is the whole egg, upright). Solid: the
 * white fills and the yolk's outline is cut out of it.
 */
export default defineIcon({
  id: 'egg-fried',
  tier: 'standard',
  tags: ['fried egg', 'sunny side up', 'breakfast', 'brunch', 'cooking', 'yolk'],
  category: 'food',
  solid: true,
  parts: ({ p, s }) => ({
    white: part([smoothClosed(polarPoints(C, white, 20).map(([x, y]) => p(x, y)), { fill: true })]),
    yolk: part([circle(p(...YOLK.c), s(YOLK.r), { knock: true })], { origin: p(...YOLK.c) }),
  }),
});
