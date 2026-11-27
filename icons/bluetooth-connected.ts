import { defineIcon, line, part } from '@castalia/dsl';
import { rune } from './bluetooth.ts';

/** The link dashes (UI units): 2 long on the rune's middle line, 7.5–9.5 out from the stem: well clear of the bends, out at the live edge. */
const DASH = { y: 12, inner: 7.5, outer: 9.5 } as const;

/**
 * Bluetooth connected: the rune exactly as drawn, with a short dash either side of its middle, as if the
 * mark were linked in on both sides. A wireless mark: glyph, no solid.
 */
export default defineIcon({
  id: 'bluetooth-connected',
  tier: 'standard',
  glyph: true,
  tags: ['bluetooth', 'paired', 'linked', 'wireless', 'connected', 'devices'],
  category: 'devices',
  parts: (ctx) => {
    const { p } = ctx;
    const { y, inner, outer } = DASH;
    return {
      rune: part([rune(ctx)], { origin: p(12, 12) }),
      left: part([line(p(12 - outer, y), p(12 - inner, y))]),
      right: part([line(p(12 + inner, y), p(12 + outer, y))]),
    };
  },
});
