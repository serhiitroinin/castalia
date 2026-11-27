import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { TEXT } from './align-left.ts';
import { arrowBetween } from './arrow-up.ts';
import { strokeK } from './type.ts';

/**
 * Text-wrap (UI units, centrelines): three rows 7 apart (list's 5 / 12 / 19) on align-left's span. The top row
 * runs on into a half round (r 3.5) at the right and back under itself as an arrow (head wings 2.5) pointing at
 * the short second row, which stops two strokes short of the tip; the last row runs full, the paragraph going
 * on below the break. A glyph: no solid.
 */
const Y = [5, 12, 19] as const;
const R = 3.5;
const TIP = 11.5;

export default defineIcon({
  id: 'text-wrap',
  tier: 'standard',
  glyph: true,
  tags: ['word wrap', 'line break', 'wrap', 'paragraph', 'text', 'format'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s } = ctx;
    const turn = TEXT.x1 - R;
    const [, head] = arrowBetween(ctx, [turn, Y[1]], [TIP, Y[1]], 2.5);
    const d = `M${TEXT.x0} ${Y[0]}H${turn}A${R} ${R} 0 0 1 ${turn} ${Y[1]}H${TIP + 0.5}`;
    return {
      lines: part([line(p(TEXT.x0, Y[1]), p(TIP - 2 * Math.max(2, strokeK(ctx)), Y[1])), line(p(TEXT.x0, Y[2]), p(TEXT.x1, Y[2]))]),
      wrap: part([path(transformPath(d, { scale: s(1) })), head!]),
    };
  },
});
