import { defineIcon } from '@castalia/dsl';
import { cornerRows } from './_rows.ts';
import { playTriangle } from './play.ts';

/**
 * List-video: the list family's three rows (list-plus's) with the family's soft play triangle at half scale (7 across, 5.5 along) in the
 * corner badge (centred on 18 18), its base at x 15.25. Differs from playlist (three rows, a 10-across triangle beside them). No solid.
 */
export default defineIcon({
  id: 'list-video',
  tier: 'lean',
  tags: ['video playlist', 'videos', 'playback', 'queue', 'list', 'media'],
  category: 'text-editing',
  parts: (ctx) => cornerRows(ctx, [playTriangle(ctx, 15.25, 18, 0.5)]),
});
