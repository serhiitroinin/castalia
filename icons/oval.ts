import { defineIcon, part, path } from '@castalia/dsl';
import { ellipseD, hwUi } from './cube.ts';

/**
 * The oval: a horizontal ellipse, ink 20.25 × 14 (a round form, so it reaches a touch past the 20 landscape
 * guide's width), about 0.7 as tall as wide, so it can't pass for a circle at 16. Drawn with the solids'
 * ellipse helper. No solid.
 */
export default defineIcon({
  id: 'oval',
  tier: 'standard',
  tags: ['ellipse', 'shape', 'geometry', 'round', 'elliptical', 'egg'],
  category: 'shapes',
  parts: (ctx) => {
    const hw = hwUi(ctx);
    return { oval: part([path(ellipseD(ctx, 12, 12, 10.125 - hw, 7 - hw))]) };
  },
});
