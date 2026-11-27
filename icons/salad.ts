import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { leafShape } from './leaf.ts';

/** The bowl (UI units, centrelines): a level rim at y 12 from 2.75 to 21.25 and a deep round belly to y 20.5. */
const BOWL = 'M2.75 12H21.25C21.25 17 17.25 20.5 12 20.5C6.75 20.5 2.75 17 2.75 12Z';
/** A half tomato standing on the rim, radius 3.25 about (16.75, 12). */
const TOMATO = 'M13.5 12A3.25 3.25 0 0 1 20 12Z';

/**
 * Salad: a deep bowl with a leaf rising from the rim on the left (leaf's own shape, pointed at
 * both ends so it stands on the rim, leaning out) and a half
 * tomato sitting on the rim to the right. Solid: bowl, leaf and tomato fill, parted by a cut along the rim.
 */
export default defineIcon({
  id: 'salad',
  tier: 'standard',
  tags: ['food', 'healthy', 'vegetables', 'diet', 'vegan', 'meal'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const T = (d: string): string => transformPath(d, { scale: ctx.s(1) });
    return {
      bowl: part([
        path(T(BOWL), { fill: true }),
        // solid: a cut along the rim parts the leaf and tomato from the filled bowl
        ...(ctx.solid ? [line(ctx.p(2, 12), ctx.p(22, 12), { knock: true })] : []),
      ]),
      leaf: part([leafShape(ctx, [8.5, 12], [5, 3.5], 2.25, 0.2, 1)], { origin: ctx.p(8.5, 12) }),
      tomato: part([path(T(TOMATO), { fill: true })], { origin: ctx.p(16.75, 12) }),
    };
  },
});
