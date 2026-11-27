import { defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

type Pt = readonly [number, number];
const f = (v: number) => +v.toFixed(4);

/**
 * pointer's glove (index finger up, folded fingers as stepped knuckles, thumb out at 45°), moved by `o` and
 * closed flat at the wrist `w`, without the cuff. 16px: pointer's wider 16px glove (one merged knuckle).
 */
function glove(o: Pt, w: number, small: boolean): string {
  const X = (x: number) => f(x + o[0]);
  const Y = (y: number) => f(y + o[1]);
  const thumb: Pt = small ? [4.41, 13.91] : [4.174, 15.826];
  // The wrist's flat runs left to where the 45° thumb line meets it.
  const hx = thumb[0] + (w - o[1] - thumb[1]);
  return small
    ? `M${X(8)} ${Y(13.6)}V${Y(5.25)}a2.25 2.25 0 0 1 4.5 0V${Y(12)}a3.375 3.375 0 0 1 6.75 0V${f(w - 2.5)}` +
        `a2.5 2.5 0 0 1 -2.5 2.5H${X(hx)}L${X(thumb[0])} ${Y(thumb[1])}a2.25 2.25 0 0 1 3.18 -3.18Z`
    : `M${X(8.25)} ${Y(14.6)}V${Y(4.875)}a1.875 1.875 0 0 1 3.75 0V${Y(11)}a1.5 1.5 0 0 1 3 0V${Y(11.75)}` +
        `a1.5 1.5 0 0 1 3 0V${Y(12.75)}a1.5 1.5 0 0 1 3 0V${f(w - 2.5)}a2.5 2.5 0 0 1 -2.5 2.5H${X(hx)}` +
        `L${X(thumb[0])} ${Y(thumb[1])}a1.875 1.875 0 0 1 2.652 -2.652Z`;
}

/**
 * Swipe-down: pointer's hand, its index finger raised, lowered to the floor, with arrow-down's arrow (small
 * wings) beside the finger: the drag the finger makes. No solid.
 */
export default defineIcon({
  id: 'swipe-down',
  tier: 'standard',
  tags: ['gesture', 'swipe', 'scroll', 'drag', 'touch', 'finger', 'down'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const o: Pt = small ? [2.25, 4.5] : [0.5, 3.25];
    const ax = small ? 4.25 : 4.5;
    const wing = 2.25;
    const scaled = glove(o, 21.25, small)
      .replace(/-?\d+(\.\d+)?/g, (m) => String(f(+m * s(1))));
    return {
      hand: part([path(scaled)], { origin: p(10, 21.25) }),
      arrow: part(arrowBetween(ctx, [ax, 2.75], [ax, small ? 10.5 : 11.25], wing)),
    };
  },
});
