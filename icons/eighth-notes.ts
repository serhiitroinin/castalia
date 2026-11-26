import { defineIcon, part, polyline } from '@castalia/dsl';
import { noteParts, stemFoot } from './eighth-note.ts';

/** Head centres: the right note sits 2 higher, so the beam climbs with the line of the heads. */
const LEFT = [5.75, 18.25] as const;
const RIGHT = [16.75, 16.25] as const;
/** Beam heights over each stem (it rises 2 over 10, parallel to the heads). */
const BEAM = [5.25, 3.25] as const;

/**
 * Two beamed eighth notes: eighth-note's tipped heads and stems, joined at the top by one beam with
 * soft corners (reach 1.5) where it meets the stems. No solid.
 */
export default defineIcon({
  id: 'eighth-notes',
  tier: 'standard',
  tags: ['music', 'notes', 'quavers', 'audio', 'sound', 'song'],
  category: 'media',
  parts: (ctx) => {
    const { p, s } = ctx;
    const [lx, ly] = stemFoot(...LEFT);
    const [rx, ry] = stemFoot(...RIGHT);
    return {
      heads: part([...noteParts(ctx, ...LEFT, ly).slice(0, 1), ...noteParts(ctx, ...RIGHT, ry).slice(0, 1)]),
      beam: part([polyline([p(lx, ly), [...p(lx, BEAM[0]), s(1.5)], [...p(rx, BEAM[1]), s(1.5)], p(rx, ry)])]),
    };
  },
});
