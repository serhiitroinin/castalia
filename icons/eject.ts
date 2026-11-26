import { defineIcon, line, part, polygon } from '@castalia/dsl';
import { barGap } from './chevron-last.ts';
import { PLAY } from './step-forward.ts';

/** step-forward's corner reach: soft but still pointed at 16px. */
const TIP_REACH = 2;

/**
 * Eject: step-forward's soft play triangle turned up, with a bar below it `barGap` from the base. The
 * bar runs the triangle's full width (the eject convention; step-forward's bar is shorter). Centred as
 * a group, shifted 1.75 toward the tip (stepParts uses 1; the full-width bar carries more mass). A control glyph: no solid.
 */
export default defineIcon({
  id: 'eject',
  tier: 'standard',
  glyph: true,
  tags: ['eject', 'disc', 'drive', 'unmount', 'media', 'tray'],
  category: 'media',
  parts: ({ p, s }) => {
    const height = barGap + PLAY.along;
    const bar = 12 + (height / 2 - 1.75);
    const base = bar - barGap;
    const tip = base - PLAY.along;
    const half = PLAY.across / 2;
    return {
      bar: part([line(p(12 - half, bar), p(12 + half, bar))]),
      triangle: part([
        polygon([
          [...p(12 - half, base), s(TIP_REACH)],
          [...p(12, tip), s(TIP_REACH)],
          [...p(12 + half, base), s(TIP_REACH)],
        ]),
      ]),
    };
  },
});
