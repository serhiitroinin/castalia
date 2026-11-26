import { arc, defineIcon, line, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Bowl (centrelines): x 7.5–16.5, rim at y 3.25, floor at 14.5; rim corners reach 1.5, the bottom at 5
 * (clamped to fit) so the cup rounds like a squircle U. Each handle loops 4.75 out from the wall, so its
 * counter stays a stroke wide at 16. Stem and foot as on webcam: a short neck and a flat foot.
 */
const BOWL = { l: 7.5, r: 16.5, t: 3.25, b: 14.5 } as const;
const HANDLE = { x: 2.75, t: 5, b: 10 } as const;
const FOOT = { half: 4.5, y: 20.75 } as const;

function handle({ p, s }: Ctx, mirror: boolean) {
  const f = (x: number) => (mirror ? 24 - x : x);
  return polyline([
    p(f(BOWL.l), HANDLE.t),
    [...p(f(HANDLE.x), HANDLE.t), s(2)],
    [...p(f(HANDLE.x), HANDLE.b), s(2)],
    p(f(BOWL.l), HANDLE.b),
  ]);
}

/**
 * Trophy: a cup with two loop handles on a neck and foot. From 24 the house highlight, a short arc in the
 * bowl's upper left. Solid: the bowl fills and the highlight cuts out; handles, neck and foot stay lines.
 * Motion: the trophy rocks on its foot (award's swing).
 */
export default defineIcon({
  id: 'trophy',
  tier: 'rich',
  tags: ['cup', 'winner', 'prize', 'champion', 'achievement', 'award', 'victory'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b } = BOWL;
    return {
      trophy: part(
        [
          roundedRect(...p(l, t), s(r - l), s(b - t), [s(1.5), s(1.5), s(5), s(5)], { fill: true }),
          arc(p(12.25, 9.25), s(2), 200, 260, { knock: true, min: 24 }),
          handle(ctx, false),
          handle(ctx, true),
          line(p(12, b), p(12, FOOT.y)),
          line(p(12 - FOOT.half, FOOT.y), p(12 + FOOT.half, FOOT.y)),
        ],
        { origin: p(12, FOOT.y) },
      ),
    };
  },
  motion: { recipes: [wiggle('trophy', 'hover', 'swing')] },
});
