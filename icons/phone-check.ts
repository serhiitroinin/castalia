import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneGlyph } from './phone.ts';

/**
 * Phone-check: phone's handset with the check glyph (heart-plus's badge glyph, as on the mail-* icons) in the
 * top-right corner the handset curls round, clear of both cups.
 */
export default defineIcon({
  id: 'phone-check',
  tier: 'standard',
  tags: ['call', 'telephone', 'accepted', 'connected', 'answered', 'done'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, phoneGlyph(ctx, 'check')),
});
