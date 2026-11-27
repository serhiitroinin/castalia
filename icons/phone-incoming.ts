import { defineIcon } from '@castalia/dsl';
import { markedPhone, phoneArrow } from './phone.ts';

/** Phone-incoming: phone's handset with a short arrow (arrow-up's head, wing 3) in the top-right corner. */
export default defineIcon({
  id: 'phone-incoming',
  tier: 'standard',
  tags: ['call', 'telephone', 'inbound', 'receive', 'ringing', 'arrow'],
  category: 'communication',
  parts: (ctx) => markedPhone(ctx, phoneArrow(ctx, 'incoming')),
});
