import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { HAND, HAND16, HAND20, openHand, wallsFrom, type HandSpec } from './hand.ts';

type Size = '24' | '20' | '16';

/**
 * Per size: hand's spec (24 a little narrower, pitch 3.4; lower tips), the turn in degrees (clockwise) and
 * where the turned hand then sits: `shift` moves it after the turn about the heel (9.5, 21.25).
 */
const SPEC: Record<Size, { hand: HandSpec; rotate: number; shift: readonly [number, number] }> = {
  '24': {
    hand: { ...HAND, walls: wallsFrom(3.4, 4, 20.5), tops: [5.25, 4.25, 5, 6.75], thumb: 2, thumbW: 3.4, notch: 14.5 },
    rotate: 12,
    shift: [-2, -1],
  },
  '20': { hand: { ...HAND20, walls: wallsFrom(3.6, 3, 20.25), tops: [5, 4, 5.5], notch: 14.5 }, rotate: 12, shift: [-2.5, -0.5] },
  '16': { hand: { ...HAND16, walls: wallsFrom(4.7, 3), thumbW: 4.75, thumb: 0.6 }, rotate: 12, shift: [-2, -1] },
};

const HEEL = [9.5, 21.25] as const;

/** The point to turn about so a turn of `deg` about HEEL lands `shift` further on: HEEL + (I − R)⁻¹·shift. */
function pivot(deg: number, [tx, ty]: readonly [number, number]): readonly [number, number] {
  const a = (deg * Math.PI) / 180;
  const c = 1 - Math.cos(a);
  const s = Math.sin(a);
  const det = c * c + s * s;
  return [HEEL[0] + (c * tx - s * ty) / det, HEEL[1] + (s * tx + c * ty) / det];
}

/**
 * Hand-waving: hand's open hand turned 12° clockwise so it leans into the wave. No motion lines: the hand fills
 * the frame and any arc would crowd a fingertip. No solid. The turned slits only keep a stroke of air after
 * pixel snapping at the listed shifts; re-check min-gap if they move.
 */
export default defineIcon({
  id: 'hand-waving',
  tier: 'standard',
  tags: ['wave', 'hello', 'hi', 'greeting', 'goodbye', 'bye'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const { hand, rotate, shift } = SPEC[k > 2 ? '16' : k > 1.6 ? '20' : '24'];
    const about = pivot(rotate, shift);
    return {
      hand: part(openHand(ctx, hand, { rotate, about }), { origin: p(...HEEL) }),
    };
  },
});
