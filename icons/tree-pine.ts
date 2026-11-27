import { defineIcon, line, part, polygon } from '@castalia/dsl';

/**
 * The pine (UI units, centrelines): trees.ts's fir (a soft triangle, 2 at the tip, 1.5 at the base corners) in two
 * tiers, an upper cone stepping in at `step` over a wider skirt down to `base`, on a trunk to the floor.
 */
export const PINE = { tip: 2.75, step: 10.75, upper: 4.75, inset: 1.75, base: 17.25, lower: 8.5, floor: 21.25 } as const;

/**
 * Tree-pine: a single conifer, trees.ts's soft fir drawn as two tiers (one outline, soft joints) on a short trunk, so
 * it reads as a pine rather than a plain cone. No solid.
 */
export default defineIcon({
  id: 'tree-pine',
  tier: 'rich',
  tags: ['pine', 'conifer', 'fir', 'evergreen', 'forest', 'christmas tree'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { tip, step, upper, inset, base, lower, floor } = PINE;
    return {
      tree: part([
        polygon([
          [...p(12, tip), s(2)],
          [...p(12 + upper, step), s(1.2)],
          [...p(12 + upper - inset, step), s(1.2)],
          [...p(12 + lower, base), s(1.5)],
          [...p(12 - lower, base), s(1.5)],
          [...p(12 - upper + inset, step), s(1.2)],
          [...p(12 - upper, step), s(1.2)],
        ]),
        line(p(12, base), p(12, floor)),
      ]),
    };
  },
});
