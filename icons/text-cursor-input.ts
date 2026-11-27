import { defineIcon, part, polyline } from '@castalia/dsl';
import { iBeam } from './text-cursor.ts';
import { strokeK } from './type.ts';

/**
 * Text-cursor-input (UI units, centrelines): a landscape field (x 3–21, y 7.25–16.75, reach 3.5) with
 * text-cursor's I-beam standing in it at x 9.5 (3.5–20.5, arms 1.75), taller than the field: an empty field
 * with the caret at its start. The field's top and bottom edges break two strokes either side of the stem so
 * the cursor reads in front. No solid.
 */
const F = { l: 3, r: 21, t: 7.25, b: 16.75, reach: 3.5 } as const;
const X = 9.5;

export default defineIcon({
  id: 'text-cursor-input',
  tier: 'standard',
  tags: ['input', 'text field', 'textbox', 'form field', 'typing', 'cursor'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s } = ctx;
    const g = 2 * strokeK(ctx);
    const [xl, xr] = [X - g, X + g];
    return {
      field: part([
        polyline([p(xl, F.t), [...p(F.l, F.t), s(F.reach)], [...p(F.l, F.b), s(F.reach)], p(xl, F.b)]),
        polyline([p(xr, F.t), [...p(F.r, F.t), s(F.reach)], [...p(F.r, F.b), s(F.reach)], p(xr, F.b)]),
      ]),
      cursor: part(iBeam(ctx, X, 3.5, 20.5, 1.75)),
    };
  },
});
