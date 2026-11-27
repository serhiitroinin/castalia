import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { pilcrow, type PilcrowShape } from './pilcrow.ts';

/**
 * pilcrow's mark shortened to 11 tall (2.75–13.75, bowl r 2.75, stems 4.5 apart) over an arrow at y 19.5
 * (x 3.25–20.75) with arrow-up's head drawn at wing 2.5. The mark sits away from the arrow's head (left for a
 * right arrow, right for a left one) so its stems never stand over the wings.
 */
const SMALL = { t: 2.75, b: 13.75, r: 2.75 } as const;
export const ARROW_Y = 19.5;

export function pilcrowArrow(ctx: Ctx, dir: 1 | -1) {
  const [a, b] = dir === 1 ? [3.25, 20.75] : [20.75, 3.25];
  const left = dir === 1 ? 5.25 : 8;
  const shape: PilcrowShape = { ...SMALL, bowl: left + SMALL.r, s1: left + 6.25, s2: left + 10.75 };
  return {
    mark: part(pilcrow(ctx, shape)),
    arrow: part(arrowBetween(ctx, [a, ARROW_Y], [b, ARROW_Y], 2.5)),
  };
}

/** Pilcrow-right: the paragraph mark over an arrow pointing right, left-to-right text. A glyph: no solid. */
export default defineIcon({
  id: 'pilcrow-right',
  tier: 'lean',
  glyph: true,
  tags: ['left to right', 'ltr', 'text direction', 'paragraph', 'pilcrow', 'formatting'],
  category: 'text-editing',
  parts: (ctx) => pilcrowArrow(ctx, 1),
});
