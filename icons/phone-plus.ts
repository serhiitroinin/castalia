import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneGlyph } from './phone.ts';

/**
 * Phone-plus: phone's handset with the plus glyph (heart-plus's badge glyph, as on the mail-* icons) in the
 * top-right corner the handset curls round, clear of both cups.
 * Solid: the handset fills, the glyph stays drawn as lines beside it.
 */
export default defineIcon({
  id: 'phone-plus',
  tier: 'standard',
  tags: ['call', 'telephone', 'new call', 'add call', 'conference', 'dial'],
  category: 'communication',
  solid: true,
  parts: (ctx) => markedPhone(ctx, phoneGlyph(ctx, 'plus')),
});
