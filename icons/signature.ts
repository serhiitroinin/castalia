import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/**
 * Signature (UI units, centrelines): a handwritten flourish over a signing line. The stroke rises from the
 * left into one big open loop (about 6 wide, so its eye stays open at 16), comes down through itself and runs
 * off right in two easing waves; the line (3.25–20.75 at 20) sits two 16px strokes below its lowest point.
 * Motion: the flourish writes itself on. No solid.
 */
const FLOURISH =
  'M3.25 16C6.5 14.25 12 9.5 12 6.25C12 4 10.5 3 9 3C6.75 3 5.75 5.5 6 8.5C6.25 11.5 7.5 15 9.75 15' +
  'C11.75 15 12.5 11.75 14.25 11.75C15.75 11.75 15.75 14.5 17.25 14.5C18.5 14.5 19.5 13 20.75 12.25';

export default defineIcon({
  id: 'signature',
  tier: 'standard',
  tags: ['sign', 'autograph', 'handwriting', 'approve', 'contract', 'e-signature'],
  category: 'text-editing',
  parts: ({ p, s }) => ({
    flourish: part([path(transformPath(FLOURISH, { scale: s(1) }))]),
    line: part([line(p(3.25, 20.5), p(20.75, 20.5))]),
  }),
  motion: { recipes: [drawOn(['flourish'], 'reveal', 'sign')] },
});
