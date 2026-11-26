import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/**
 * The sheet (UI units, centrelines): a landscape table, the 20 × 16 guide (2.75–21.25 across, 4–20 down) with
 * the folder's body reach 4.5, ruled into a header row and a first column: a header rule wall to wall, a
 * column rule top to bottom, and from 20px a row rule under the header. No page or fold: the page with a
 * grid is file-spreadsheet.
 */
export const SHEET = { l: 2.75, t: 4, w: 18.5, h: 16, header: 9, row: 14.5, col: 8.75 } as const;

function rules({ p }: Ctx): Element[] {
  const { l, t, w, h, header, row, col } = SHEET;
  return [
    line(p(l, header), p(l + w, header)),
    line(p(col, t), p(col, t + h)),
    line(p(col, row), p(l + w, row), { min: 20 }),
  ];
}

/** Sheet: a landscape table with a header row and a first column, a row rule from 20px. No solid. */
export default defineIcon({
  id: 'sheet',
  tier: 'standard',
  tags: ['spreadsheet', 'table', 'excel', 'csv', 'cells', 'grid'],
  category: 'files',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, t, w, h } = SHEET;
    return {
      frame: part([roundedRect(...p(l, t), s(w), s(h), s(4.5))]),
      rules: part(rules(ctx)),
    };
  },
});
