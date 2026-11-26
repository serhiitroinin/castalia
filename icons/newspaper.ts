import { defineIcon, line, part, polygon, polyline, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './file-check.ts';

/**
 * The folded broadsheet (UI units, centrelines). The front page spans `l`..`r` × `t`..`b` with the
 * container reach 4.5 on its free corners. Folded under it on the left, the inner pages show as a
 * narrower leaf from `leafL`, its top at `leafT` (a tight turn, reach 2), meeting the front page's left
 * edge, which curls into the shared foot (reach 2) a stroke above the floor. Ink 18.5 × 16.5, the
 * landscape guide.
 */
export const BROADSHEET = { l: 6.25, r: 21.25, t: 3.75, b: 20.25, leafL: 2.75, leafT: 9.75 } as const;
/** 16: the leaf widens to 4.5 (out to 2.5, the front page's edge in to 7) so a stroke of space stays inside it. */
const sheet = (ctx: Ctx) => (strokeK(ctx) > 2 ? { ...BROADSHEET, l: 7, leafL: 2.5 } : BROADSHEET);

/** The outline: front page and the leaf folded behind it, one closed squircle polygon. */
export function broadsheet(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { l, r, t, b, leafL, leafT } = sheet(ctx);
  return polygon([
    [...p(l, t), s(3.5)],
    [...p(r, t), s(4.5)],
    [...p(r, b), s(4.5)],
    [...p(leafL, b), s(3.5)],
    [...p(leafL, leafT), s(2)],
    p(l, leafT),
  ]);
}

/** The front page's left edge below the leaf's top: down, then curling right into the floor. */
export function broadsheetFold(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { l, b, leafT } = sheet(ctx);
  return polyline([p(l, leafT), [...p(l, b), s(2)], p(l + 2.5, b)]);
}

/**
 * Print on the front page, a stroke of ink inside the fold and the right edge. A masthead across the top.
 * 24: under it a picture block on the left with two column lines beside it, and a full line at the foot.
 * 20: the masthead and two lines, the last short. 16: the masthead and one full line.
 */
function print(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  if (k > 2) return [line(p(11.5, 8.25), p(16.75, 8.25)), line(p(11.5, 15.75), p(16.75, 15.75))];
  if (k > 1.6) return [line(p(9.75, 7.5), p(17.5, 7.5)), line(p(9.75, 11.75), p(17.5, 11.75)), line(p(9.75, 16), p(14, 16))];
  return [
    line(p(9.25, 7), p(18.25, 7)),
    roundedRect(...p(9.25, 10.25), s(4), s(3.75), s(1.2)),
    line(p(16.25, 10.25), p(18.25, 10.25)),
    line(p(16.25, 14), p(18.25, 14)),
    line(p(9.25, 17.25), p(18.25, 17.25)),
  ];
}

/**
 * Newspaper: a folded broadsheet, the front page with the inner leaf peeking out on its left, a masthead
 * across the top and (from 24) a picture block beside a column of text. Unlike news (a single flat page), it is
 * folded and laid out in columns. No solid.
 */
export default defineIcon({
  id: 'newspaper',
  tier: 'standard',
  tags: ['news', 'press', 'journalism', 'daily', 'headline', 'article'],
  category: 'files',
  parts: (ctx) => ({
    paper: part([broadsheet(ctx), broadsheetFold(ctx)]),
    print: part(print(ctx)),
  }),
});
