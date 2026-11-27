import { defineIcon, polyline } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { fallingFrom, type Mark, type P } from './cloud.ts';
import { fallFloor } from './cloud-rain.ts';

/**
 * Cloud-lightning: the high cloud with a bolt dropping out of its belly: a stroke down-left, a short step right,
 * a stroke down-left to the floor, its turns lightly rounded. The cloud's ends clear the bolt like rain.
 * Motion: the bolt flickers on hover.
 */
export default defineIcon({
  id: 'cloud-lightning',
  tier: 'standard',
  tags: ['weather', 'storm', 'thunder', 'lightning', 'thunderstorm', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p } = ctx;
    const B = fallFloor(ctx);
    // The step is wide enough that the two slanted strokes keep the minimum gap (wider at 16).
    const w = ctx.stroke / ctx.s(1) > 2 ? 6 : 5;
    const x1 = 12 - w / 2 - 0.25;
    const pts: P[] = [
      [x1 + 3.5, 12.25],
      [x1, 17],
      [x1 + w, 17],
      [x1 + w - 3.5, B],
    ];
    const bolt = polyline([p(...pts[0]!), [...p(...pts[1]!), ctx.r.detail], [...p(...pts[2]!), ctx.r.detail], p(...pts[3]!)]);
    const guard: Mark[] = pts.slice(1).map((b, i) => ({ a: pts[i]!, b }));
    const { cloud, fall } = fallingFrom(ctx, [], { els: [bolt], guard });
    return { cloud, bolt: fall };
  },
  motion: { recipes: [wiggle('bolt')] },
});
