import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneGlyph } from './phone.ts';

/**
 * Phone-x: phone's handset with the x glyph (heart-plus's badge glyph, as on the mail-* icons) in the
 * top-right corner the handset curls round, clear of both cups.
 * Solid: the handset fills, the glyph stays drawn as lines beside it.
 */
export default defineIcon({
  id: 'phone-x',
  tier: 'standard',
  tags: ['call', 'telephone', 'declined', 'rejected', 'cancel', 'end call'],
  category: 'communication',
  solid: true,
  parts: (ctx) => markedPhone(ctx, phoneGlyph(ctx, 'x')),
});
