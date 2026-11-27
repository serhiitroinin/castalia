import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneArrow } from './phone.ts';

/** Phone-outgoing: phone's handset with a short arrow (arrow-up's head, wing 3) in the top-right corner. */
export default defineIcon({
  id: 'phone-outgoing',
  tier: 'standard',
  tags: ['call', 'telephone', 'outbound', 'dial', 'calling', 'arrow'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, phoneArrow(ctx, 'outgoing')),
});
