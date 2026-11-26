import { defineIcon, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';
import { circleChevronScale } from './circle-chevron-right.ts';
import { chevronPoints, type ChevronDir } from './chevron-right.ts';

/**
 * square-check's box (3–21, reach 5) holding circle-chevron's chevron (`chevron-right` at 0.8),
 * centred. Every square-chevron draws from this. No solid, per its concept entry.
 */
export function squareChevron({ p, s, r }: Pick<Ctx, 'p' | 's' | 'r'>, dir: ChevronDir) {
  return {
    box: part([roundedRect(...p(3, 3), s(18), s(18), r.outer, { fill: true })]),
    chevron: part([polyline(chevronPoints(dir, circleChevronScale).map(([x, y]) => p(x, y)), { knock: true })]),
  };
}

export default defineIcon({
  id: 'square-chevron-right',
  tier: 'lean',
  tags: ['next', 'forward', 'navigation', 'direction', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => squareChevron(ctx, 'right'),
});
