import { defineIcon } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/** The bare ring of every circle-* icon (circle-play's `ringMedia`, ink on the circle keyline). Solid: filled disc. */
export default defineIcon({
  id: 'circle',
  tier: 'lean',
  tags: ['shape', 'round', 'radio', 'unchecked', 'bullet', 'geometry'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ ring: ringMedia(ctx, []).ring }),
});
