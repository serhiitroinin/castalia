import { defineIcon, line, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { SPEAKER, speaker } from './volume.ts';

/**
 * The x where the waves were: half-arm run 2.75 about (19, 12), so its left tips sit 4.75 clear of the
 * mouth (a full stroke of ink gap at 16) and its right tips end at x 21.75, by the outer wave's crest.
 */
const X = { c: [19, 12] as const, d: 2.75 } as const;

/**
 * Volume-off: volume's speaker with an x in place of the waves (the concept is tagged "volume x" /
 * "speaker x", so x, not a slash). Solid: the speaker fills, the x stays a line.
 */
export default defineIcon({
  id: 'volume-off',
  tier: 'standard',
  tags: ['mute', 'muted', 'speaker', 'sound off', 'silent', 'audio'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const [cx, cy] = X.c;
    const { d } = X;
    return {
      speaker: part([speaker(ctx)], { origin: p(SPEAKER.mouth, 12) }),
      x: part([line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))], {
        origin: p(cx, cy),
      }),
    };
  },
  motion: { recipes: [drawOn(['x'], 'state', 'mute')] },
});
