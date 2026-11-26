import { defineIcon } from '@castalia/dsl';
import { letterBadge } from './hd.ts';

/**
 * GIF: hd's stroked capitals in hdr's 20 × 14 landscape box at 24; at 16 and 20 three letters can't
 * clear the box by a stroke, so they stand alone. The G's crossbar turns in at mid-height from a short
 * right stem (so it can't read as a C), which needs a stem's gap to the I. No solid: a format label.
 */
export default defineIcon({
  id: 'gif',
  tier: 'standard',
  tags: ['animated', 'animation', 'image', 'meme', 'format', 'clip'],
  category: 'media',
  parts: (ctx) => letterBadge(ctx, ['G', 'I', 'F'], 'wide'),
});
