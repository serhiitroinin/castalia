import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';
import { barGap } from './chevron-last.ts';

/** The play triangle: 11 along, 14 across (a touch narrower than equilateral, so it doesn't read as a wedge). */
export const PLAY = { along: 11, across: 14 } as const;
/** Squircle reach at the triangle's corners: soft but still pointed at 16px. */
const TIP_REACH = 2;

/**
 * Frame step: a soft play triangle with a bar behind it, `barGap` (chevron-last's two-stroke gap) back
 * from the triangle's base. `dir` 1 points right (step forward), -1 left (step back). The pair is centred
 * as a group and shifted 1 toward the tip, since the base and bar carry the mass (puts the ink centroid on centre).
 */
export function stepParts({ p, s }: Ctx, dir: 1 | -1) {
  const width = barGap + PLAY.along;
  const bar = 12 - dir * (width / 2 - 1);
  const base = bar + dir * barGap;
  const tip = base + dir * PLAY.along;
  const half = PLAY.across / 2;
  return {
    bar: part([line(p(bar, 12 - half + 1), p(bar, 12 + half - 1))]),
    play: part([
      polygon([
        [...p(base, 12 - half), s(TIP_REACH)],
        [...p(tip, 12), s(TIP_REACH)],
        [...p(base, 12 + half), s(TIP_REACH)],
      ]),
    ]),
  };
}

/** Bar, then a play triangle pointing right: advance one frame or step. A control glyph: no solid. */
export default defineIcon({
  id: 'step-forward',
  tier: 'standard',
  glyph: true,
  tags: ['next', 'frame', 'advance', 'media', 'playback', 'right'],
  category: 'arrows',
  parts: (ctx) => stepParts(ctx, 1),
});
