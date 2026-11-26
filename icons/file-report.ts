import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { is16, knocked, markedFile } from './file-check.ts';

/**
 * The chart's bars (UI units, centrelines): [x, top], all standing on y 18.5 (a stroke of counter above the
 * page floor). Three bars 4 apart at 24 and 20, the middle one tallest (it stands left of the fold, where
 * the page has room); at 16 the stroke leaves room for two, 4.5 apart, rising to the right.
 */
const BASE = 18.5;
const BARS: [number, number][] = [
  [8, 15.5],
  [12, 11.5],
  [16, 13.5],
];
const BARS_16: [number, number][] = [
  [9.75, 15.5],
  [14.25, 12.75],
];

function chart(ctx: Ctx): Element[] {
  const { p } = ctx;
  return (is16(ctx) ? BARS_16 : BARS).map(([x, top]) => line(p(x, BASE), p(x, top)));
}

/**
 * File-report: the sheet with a small bar chart under the fold, three round-capped bars of different
 * heights (two at 16): a document of figures. Solid: the filled sheet with the bars cut out.
 */
export default defineIcon({
  id: 'file-report',
  tier: 'standard',
  tags: ['document', 'statistics', 'chart', 'analytics', 'summary', 'audit'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFile(ctx, knocked(ctx, chart(ctx)), [12, 15]),
});
