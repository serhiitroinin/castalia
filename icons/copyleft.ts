import { arc, defineIcon } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * Copyleft: the copyright sign mirrored, circle-play's ring holding a C that opens to the left (a 260° arc,
 * open ±50° about west). Radius 4.25 at 20 and up, 3.75 at 16 so it keeps a stroke clear of the ring.
 * Solid: filled disc, the C cut out.
 */
export default defineIcon({
  id: 'copyleft',
  tier: 'standard',
  tags: ['license', 'gpl', 'open source', 'free software', 'rights', 'legal'],
  category: 'text-editing',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const r = stroke / s(1) > 2 ? 3.75 : 4.25;
    const { ring, mark } = ringMedia(ctx, [arc(p(11.75, 12), s(r), -130, 130)]);
    return { ring, c: mark };
  },
});
