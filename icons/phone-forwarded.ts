import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneArrow } from './phone.ts';

/** Phone-forwarded: phone's handset with a short arrow (arrow-up's head, wing 3) in the top-right corner. */
export default defineIcon({
  id: 'phone-forwarded',
  tier: 'standard',
  tags: ['call', 'telephone', 'forward', 'redirect', 'transfer', 'arrow'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, phoneArrow(ctx, 'forwarded')),
});
