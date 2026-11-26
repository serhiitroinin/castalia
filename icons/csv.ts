import { defineIcon, part, path, polygon, transformPath, type Ctx } from '@castalia/dsl';

/** file.ts's page (it exports nothing; numbers copied): 16×19, reach 5, cut top-right corner with a rounded fold. */
function page({ p, s, r }: Ctx) {
  return [
    polygon([p(14, 2.5), [...p(4, 2.5), r.outer], [...p(4, 21.5), r.outer], [...p(20, 21.5), r.outer], p(20, 8.5)]),
    path(transformPath('M14 2.5V6.3a2.2 2.2 0 0 0 2.2 2.2H20', { scale: s(1) })),
  ];
}

/**
 * CSV: file's page ruled as a table across its lower part: a header rule a fold's depth below the fold
 * (y 13), two column rules splitting the page in thirds, and a row rule (y 17.25) from 20px. The rules run
 * into the page edges, so the cells use the whole width and hold a stroke of gap at 16. No solid.
 */
export default defineIcon({
  id: 'csv',
  tier: 'standard',
  tags: ['spreadsheet', 'table', 'data', 'comma', 'export', 'file'],
  category: 'files',
  parts: (ctx) => {
    const { s } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      page: part(page(ctx)),
      table: part([
        path(T('M4 13H20')),
        path(T('M4 17.25H20'), { min: 20 }),
        path(T('M9.333 13V21.5')),
        path(T('M14.667 13V21.5')),
      ]),
    };
  },
});
