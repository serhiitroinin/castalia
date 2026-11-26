import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Chain geometry, authored upright (axis vertical through the centre) and turned 45° clockwise, so the
 * links run bottom-left to top-right. Each link is an open squircle U (8 wide, reach 3.5 clamped to a
 * near-stadium end) facing the other; the bar is the middle link seen edge-on.
 */
export const LINK = { half: 4, end: 9.25, arm: 2.25, bar: 4.75 } as const;

/**
 * Half-width of a link. 16 (stroke 2.25): a little wider so the bar keeps a full stroke of air on both
 * sides after snapping.
 */
export const linkHalf = (stroke: number): number => (stroke > 2 ? 4.75 : LINK.half);

/** Upright offset (dx, dy) from the centre → screen point in UI units, turned 45° clockwise. */
export const turn45 = (dx: number, dy: number): [number, number] => {
  const k = Math.SQRT1_2;
  return [12 + (dx - dy) * k, 12 + (dx + dy) * k];
};

/** One link: an open U whose closed end sits `shift` further out along the axis. `dir` -1 = upper, 1 = lower. */
export function linkU({ p, s, stroke }: Ctx, dir: -1 | 1, shift = 0): Element {
  const { end, arm } = LINK;
  const half = linkHalf(stroke / s(1));
  const at = (dx: number, dy: number) => p(...turn45(dx, dir * (dy + shift)));
  return polyline([at(-half, arm), [...at(-half, end), s(3.5)], [...at(half, end), s(3.5)], at(half, arm)]);
}

/**
 * Link: two open squircle links facing each other along the 45° diagonal, joined by a short bar.
 * A conventional chain, drawn with the house squircle ends. No solid: there is no container to fill.
 */
export default defineIcon({
  id: 'link',
  tier: 'lean',
  tags: ['chain', 'hyperlink', 'url', 'connect', 'attach'],
  category: 'actions',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      upper: linkU(ctx, -1),
      bar: line(p(...turn45(0, LINK.bar)), p(...turn45(0, -LINK.bar))),
      lower: linkU(ctx, 1),
    };
  },
  motion: { recipes: [pop(['upper', 'bar', 'lower'], 'state', 'connect')] },
});
