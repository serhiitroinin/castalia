import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * A table column and a plus beside it (UI units, centrelines), drawn for the left side; `side: 'right'`
 * mirrors it about x 12. The column is 8 wide on the live area's full height (12.75–20.75 × 2.75–21.25,
 * reach 2 so it stays a column, not a capsule), cut into three equal cells. The plus (circle-plus's mark,
 * arms 3) sits centred at x 5.25, y 12, its arm tip two strokes clear of the column at 16. Both sit half a
 * unit toward the plus, whose light mass would otherwise leave the drawing right-heavy.
 */
export const COLUMN = { l: 12.75, r: 20.75, t: 2.75, b: 21.25, reach: 2, plus: [5.25, 12] as const, arm: 3 } as const;

/** The column (with its cell lines) and the plus, on the given side. */
export function columnInsert(ctx: Ctx, side: 'left' | 'right') {
  const { p, s } = ctx;
  const X = (x: number): number => (side === 'left' ? x : 24 - x);
  const { l, r, t, b, reach, plus, arm } = COLUMN;
  const x0 = Math.min(X(l), X(r));
  const cell = (b - t) / 3;
  const [px, py] = [X(plus[0]), plus[1]];
  return {
    column: part([
      roundedRect(...p(x0, t), s(r - l), s(b - t), s(reach)),
      line(p(x0, t + cell), p(x0 + r - l, t + cell)),
      line(p(x0, t + 2 * cell), p(x0 + r - l, t + 2 * cell)),
    ]),
    plus: part([line(p(px - arm, py), p(px + arm, py)), line(p(px, py - arm), p(px, py + arm))], { origin: p(px, py) }),
  };
}

/** Column-insert-left: a table column with a plus on its left, where the new column goes. No solid. */
export default defineIcon({
  id: 'column-insert-left',
  tier: 'standard',
  tags: ['table', 'column', 'insert', 'spreadsheet', 'before', 'add'],
  category: 'dev',
  parts: (ctx) => columnInsert(ctx, 'left'),
});
