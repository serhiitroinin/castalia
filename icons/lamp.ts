import { defineIcon, line, part, path, polygon, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** A lamp shade (UI units): a soft trapezoid from `top` to `bottom` on x = 12, `wt` wide at the top and `wb` at the hem. */
export interface Shade {
  readonly top: number;
  readonly bottom: number;
  readonly wt: number;
  readonly wb: number;
}

/** The shade shared by lamp and lamp-floor: small joints (reach 1.5) at the top, softer (2) at the hem. */
export function shade({ p, s }: Ctx, { top, bottom, wt, wb }: Shade): Element {
  return polygon([
    [...p(12 - wt / 2, top), s(1.5)],
    [...p(12 + wt / 2, top), s(1.5)],
    [...p(12 + wb / 2, bottom), s(2)],
    [...p(12 - wb / 2, bottom), s(2)],
  ]);
}

/** Table lamp shade: wide and low on the canvas, so the stand stays short. */
export const TABLE_SHADE: Shade = { top: 3, bottom: 11, wt: 8, wb: 15 };

/**
 * Lamp: a table lamp, a wide shade on a short stem standing on a domed foot (x 7.5–16.5, 2.75 tall). Floor lamp
 * shares the shade on a tall pole. No solid. Motion: the shade nods on hover.
 */
export default defineIcon({
  id: 'lamp',
  tier: 'rich',
  tags: ['table lamp', 'desk lamp', 'light', 'lighting', 'bedside', 'furniture'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const foot = 'M7.5 21.25C7.5 19.1 9 18.5 12 18.5S16.5 19.1 16.5 21.25Z';
    return {
      shade: part([shade(ctx, TABLE_SHADE)], { origin: p(12, TABLE_SHADE.bottom) }),
      stand: part([line(p(12, TABLE_SHADE.bottom), p(12, 18.5)), path(transformPath(foot, { scale: s(1) }))]),
    };
  },
  motion: { recipes: [wiggle('shade')] },
});
