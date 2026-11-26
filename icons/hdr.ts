import { defineIcon } from '@castalia/dsl';
import { letterBadge } from './hd.ts';

/**
 * HDR: hd's stroked capitals in the 20 × 14 landscape box at 24 (the 18 square can't hold three letters
 * with two facing stems). At 16 and 20 the box can't clear them by a stroke, so they stand alone.
 * No solid: a mode label, not a state.
 */
export default defineIcon({
  id: 'hdr',
  tier: 'standard',
  tags: ['high dynamic range', 'photo', 'camera', 'contrast', 'video', 'exposure'],
  category: 'media',
  parts: (ctx) => letterBadge(ctx, ['H', 'D', 'R'], 'wide'),
});
