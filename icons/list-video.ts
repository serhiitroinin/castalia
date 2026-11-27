import { defineIcon } from '@castalia/dsl';
import { listRows } from './list-plus.ts';
import { playTriangle } from './play.ts';

/**
 * List-video: list-plus's rows with the family's soft play triangle at half scale (7 across, 5.5 along) in the
 * corner, its base at x 15.25. Differs from playlist (three rows, a 10-across triangle beside them). No solid.
 */
export default defineIcon({
  id: 'list-video',
  tier: 'lean',
  tags: ['video playlist', 'videos', 'playback', 'queue', 'list', 'media'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, [playTriangle(ctx, 15.25, 17.75, 0.5)]),
});
