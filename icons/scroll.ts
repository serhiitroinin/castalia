import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The scroll (UI units, centrelines): a sheet 10 wide (`sheetL`–`sheetR`) between two rolls, each a capsule
 * 14 wide and 4.5 tall (reach 2, clamped to near round ends). The rolls are offset: the top one sticks out to
 * the left of the sheet, the bottom one to the right, so it reads as parchment wound off one roll onto the
 * other, not as a column. Script shares the roll.
 */
export const SCROLL = { l: 3, r: 21, rollW: 14, rollH: 4.5, top: 2.75, bottom: 21.25, sheetL: 7, sheetR: 17 } as const;

/** A roll: the capsule with its top-left corner at (`x`, `y`), `w` wide. */
export function roll({ p, s }: Ctx, x: number, y: number, w: number = SCROLL.rollW): Element {
  return roundedRect(...p(x, y), s(w), s(SCROLL.rollH), s(2));
}

/** The bottom roll's top edge. */
export const bottomRollY = SCROLL.bottom - SCROLL.rollH;
/** The sheet's sides (x). */
export const sheetSides = [SCROLL.sheetL, SCROLL.sheetR] as const;

/**
 * Written lines: two at 24 (a long one and a short one), one at 20 where two would crowd the rolls, none at
 * 16 where the sheet is too narrow to keep a stroke of air either side.
 */
function writing(ctx: Ctx): Element[] {
  const { p } = ctx;
  if (strokeK(ctx) > 2) return [];
  if (strokeK(ctx) > 1.6) return [line(p(9.75, 12), p(14.25, 12))];
  return [line(p(9.5, 10.25), p(14.5, 10.25)), line(p(9.5, 13.75), p(12.5, 13.75))];
}

/** Scroll: a sheet of parchment rolled up at both ends, with writing on it. No solid. */
export default defineIcon({
  id: 'scroll',
  tier: 'standard',
  tags: ['parchment', 'paper', 'scripture', 'story', 'log', 'document'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const { top, rollH } = SCROLL;
    const [a, b] = sheetSides;
    const text = writing(ctx);
    return {
      rolls: part([roll(ctx, SCROLL.l, top), roll(ctx, SCROLL.r - SCROLL.rollW, bottomRollY)]),
      sheet: part([line(p(a, top + rollH), p(a, bottomRollY)), line(p(b, top + rollH), p(b, bottomRollY))]),
      ...(text.length ? { text: part(text) } : {}),
    };
  },
});
