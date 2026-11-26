import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { toggleParts } from './toggle-left.ts';

/** Toggle on: toggle-left's pill switch with its knob at the right. No solid. Motion: the knob tugs toward off. */
export default defineIcon({
  id: 'toggle-right',
  tier: 'lean',
  tags: ['switch', 'toggle', 'on', 'enabled', 'setting', 'control'],
  category: 'status',
  parts: (ctx) => toggleParts(ctx, true),
  motion: { recipes: [nudge('knob', [-1, 0], 'state', 'slide')] },
});
