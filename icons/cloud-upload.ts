import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { cloudParts } from './cloud-download.ts';

/** The cloud-download drawing with the arrow mirrored: head inside the cloud, shaft leaving through the open bottom. */
export default defineIcon({
  id: 'cloud-upload',
  tier: 'standard',
  tags: ['cloud', 'upload', 'sync', 'backup', 'publish', 'arrow'],
  category: 'actions',
  parts: (ctx) => cloudParts(ctx, false),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
