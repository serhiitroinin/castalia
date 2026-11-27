import { defineIcon, part } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { rune } from './bluetooth.ts';

/** The rune sits this far right of centre, so the slash meets the bottom chevron's leg rather than its point. */
const SHIFT = 0.5;

/**
 * Bluetooth off: the rune crossed by the `off` slash (full diagonal, the same line as `badge('off')`), cut
 * back round it with the badge gap as on bell-off (`cutBase`; scraps under 2 units dropped). What stays: the
 * top chevron with the upper stem, the left tail, and the bottom chevron meeting the slash.
 * A wireless mark: glyph, no solid. Motion: the slash draws on.
 */
export default defineIcon({
  id: 'bluetooth-off',
  tier: 'standard',
  glyph: true,
  tags: ['bluetooth', 'disabled', 'disconnected', 'wireless', 'slash', 'unpaired'],
  category: 'devices',
  parts: (ctx) => ({
    rune: part(cutBase(ctx, [rune(ctx, { x: 12 + SHIFT, y: 12, f: 1 })]), { origin: ctx.p(12, 12) }),
    off: part([offSlash(ctx)]),
  }),
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
