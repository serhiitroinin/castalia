import { defineIcon } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { badgedCloud } from './cloud.ts';
import { SYNC_C, syncArrows } from './folder-sync.ts';

/**
 * Cloud-sync: the cloud with folder-sync's two chasing arrows over its lower-right lobe, the outline cut back
 * around them with the badge gap. No solid. Motion: the arrows make a half turn on loop, as refresh.
 */
export default defineIcon({
  id: 'cloud-sync',
  tier: 'standard',
  tags: ['cloud', 'synchronize', 'refresh', 'backup', 'update', 'cycle'],
  category: 'weather',
  parts: (ctx) => badgedCloud(ctx, syncArrows(ctx), SYNC_C),
  motion: { recipes: [turn('badge', 180, 'loop', 'spin')] },
});
