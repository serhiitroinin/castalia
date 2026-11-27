import { defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/**
 * A pipe elbow (UI units, centrelines): two parallel walls 5 apart run in from the left, bend down (outer
 * reach 5, inner 1.2) and run out at the bottom, each open end capped by a flange, a pill one stroke thick
 * that stands 2.25 proud of the walls. The literal pipe, not stages and arrows: a row of boxes and an arrow
 * read as "transfer" or a dumbbell. The bend and the flanges are what say pipe; a straight run reads as a bar.
 */
const PIPE = { l: 2.75, b: 21.25, outerY: 6, innerY: 11, outerX: 19, innerX: 14, lip: 2.25 } as const;

/** Pipeline: a flanged pipe with a bend. No solid. */
export default defineIcon({
  id: 'pipeline',
  tier: 'standard',
  tags: ['ci', 'cd', 'pipe', 'build', 'deploy', 'process'],
  category: 'dev',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { l, b, outerY, innerY, outerX, innerX, lip } = PIPE;
    return {
      pipe: part([
        polyline([p(l, outerY), [...p(outerX, outerY), s(5)], p(outerX, b)]),
        polyline([p(l, innerY), [...p(innerX, innerY), s(1.2)], p(innerX, b)]),
      ]),
      flanges: part([
        line(p(l, outerY - lip), p(l, innerY + lip)),
        line(p(innerX - lip, b), p(outerX + lip, b)),
      ]),
    };
  },
});
