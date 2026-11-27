import { defineIcon, part, polyline } from '@castalia/dsl';

type Box = readonly [left: number, top: number, right: number, bottom: number];

/** The three Zs (UI units, centrelines), largest bottom-left, rising and shrinking to the top-right. */
export const ZS: Record<'big' | 'mid' | 'small', Box> = {
  big: [2.5, 14, 9.5, 21],
  mid: [11.75, 7.5, 17, 12.75],
  small: [19, 2, 22, 5.75],
};

/**
 * Zzz: three letter Zs climbing up and to the right, each smaller than the last; the smallest from 20px (at 16px the other two move up 1.25 and right 1.75 to stay centred). Motion-free,
 * no solid.
 */
export default defineIcon({
  id: 'zzz',
  tier: 'standard',
  tags: ['sleep', 'snooze', 'rest', 'nap', 'tired', 'asleep'],
  category: 'health',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    // at 16px the small Z drops out, so the pair moves up and right to keep the weight centred
    const shift = stroke / s(1) > 2 ? ([1.75, -1.25] as const) : ([0, 0] as const);
    const at = ([l, t, r, b]: Box): Box => [l + shift[0], t + shift[1], r + shift[0], b + shift[1]];
    const z = ([l, t, r, b]: Box, min?: 20) =>
      polyline(
        [
          [...p(l, t), 0],
          [...p(r, t), 0],
          [...p(l, b), 0],
          [...p(r, b), 0],
        ],
        min ? { min } : undefined,
      );
    return {
      big: part([z(at(ZS.big))]),
      mid: part([z(at(ZS.mid))]),
      small: part([z(ZS.small, 20)]),
    };
  },
});
