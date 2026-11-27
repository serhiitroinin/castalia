import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneGlyph } from './phone.ts';

/**
 * Phone-minus: phone's handset with the minus glyph (heart-plus's badge glyph, as on the mail-* icons) in the
 * top-right corner the handset curls round, clear of both cups.
 */
export default defineIcon({
  id: 'phone-minus',
  tier: 'standard',
  tags: ['call', 'telephone', 'remove call', 'subtract', 'end', 'drop'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, phoneGlyph(ctx, 'minus')),
});
