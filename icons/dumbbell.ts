import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The dumbbell (UI units, centrelines), level across the middle: a plate each side 4.5 wide and 15 tall (corners
 * 2), the grip between them, and a short stub of bar out past each plate.
 */
export const BELL = { plate: [4.75, 9.25] as const, top: 4.5, bottom: 19.5, stub: 2.5 } as const;

function plate(ctx: Ctx, x0: number, x1: number): Element {
  const { p, s } = ctx;
  const { top: t, bottom: b } = BELL;
  return polygon(
    [[...p(x0, t), s(2)], [...p(x1, t), s(2)], [...p(x1, b), s(2)], [...p(x0, b), s(2)]],
    { fill: true },
  );
}

/**
 * Dumbbell: a hand weight lying level, two tall plates on a bar, the grip between them and a stub of bar out past
 * each plate. Reads as a pair of plates on a bar, where
 * weight (the kettlebell) is one round body under a handle. Solid: plates fill.
 */
export default defineIcon({
  id: 'dumbbell',
  tier: 'rich',
  tags: ['gym', 'fitness', 'workout', 'exercise', 'strength', 'training'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const [a, b] = BELL.plate;
    const { stub } = BELL;
    return {
      left: part([plate(ctx, a, b), line(p(stub, 12), p(a, 12))], { origin: p(7, 12) }),
      right: part([plate(ctx, 24 - b, 24 - a), line(p(24 - a, 12), p(24 - stub, 12))], { origin: p(17, 12) }),
      grip: part([line(p(b, 12), p(24 - b, 12))]),
    };
  },
});
