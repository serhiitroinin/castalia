import { defineIcon, part, polyline, line, type Ctx } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The capital E: a stem with three bars, the top and bottom corners at reach 1.2. Cap height 10 at 20 and
 * 24 (bars 5 apart); 9 at 16, where the bars and the box sit exactly two strokes apart. The middle bar is
 * 0.8 of the others, and the letter sits a quarter right of centre (the open side carries less ink).
 */
function letterE({ p, s, stroke }: Ctx) {
  const h = stroke / s(1) > 2 ? 9 : 10;
  const w = 6;
  const x = 12.25 - w / 2;
  const t = 12 - h / 2;
  const b = 12 + h / 2;
  return [
    polyline([p(x + w, t), [...p(x, t), s(1.2)], [...p(x, b), s(1.2)], p(x + w, b)]),
    line(p(x, 12), p(x + w * 0.8, 12)),
  ];
}

/** Explicit content: square-check's box holding a stroked E. A content label: no solid. */
export default defineIcon({
  id: 'explicit',
  tier: 'standard',
  tags: ['explicit', 'mature', 'adult', 'parental advisory', 'rating', 'content'],
  category: 'status',
  parts: (ctx) => ({ box: arrowBox(ctx), letter: part(letterE(ctx)) }),
});
