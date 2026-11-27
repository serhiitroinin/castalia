import { circle, defineIcon, line, part, polyline, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The tree (UI units, centrelines): trees.ts's round broadleaf grown to stand alone, a crown of radius `R` about `c`
 * on a trunk down to the floor. From 20 the trunk runs on up into the crown and forks into two branches at `fork`.
 */
export const TREE = { c: [12, 9.75] as const, R: 7, floor: 21.25, fork: 13.25, branch: [2.5, 2.5] } as const;

/**
 * Tree: one round broadleaf on its trunk (trees.ts's broadleaf, larger), from 20 the trunk forking into two
 * branches inside the crown. No solid.
 */
export default defineIcon({
  id: 'tree',
  tier: 'rich',
  tags: ['deciduous', 'nature', 'park', 'forest', 'plant', 'oak'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { c, R, floor, fork, branch } = TREE;
    const [cx, cy] = c;
    const small = strokeK(ctx) > 2;
    const [bx, by] = branch;
    return {
      crown: part([circle(p(cx, cy), s(R))], { origin: p(cx, cy + R) }),
      trunk: part([
        line(p(cx, small ? cy + R : fork), p(cx, floor)),
        polyline([p(cx - bx, fork - by), [...p(cx, fork), s(1.2)], p(cx + bx, fork - by)], { min: 20 }),
      ]),
    };
  },
});
