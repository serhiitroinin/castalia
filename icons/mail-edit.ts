import { defineIcon, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { badgePencil } from './clipboard-edit.ts';
import { badgedMail } from './mail-open.ts';

/** Pencil centre (UI units): clipboard-edit's stub, laid across the envelope's lower-right corner. */
const PENCIL_C: Vec = [18.75, 16.5];

/**
 * Mail-edit: mail's envelope with clipboard-edit's pencil stub (pencil.ts at 0.76) across its lower-right
 * corner, body and flap cut back around it with the badge gap. Compose or edit a message. No solid.
 */
export default defineIcon({
  id: 'mail-edit',
  tier: 'standard',
  tags: ['email', 'envelope', 'compose', 'write', 'pencil', 'draft'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, badgePencil(ctx, PENCIL_C), PENCIL_C),
  motion: { recipes: [wiggle('badge')] },
});
