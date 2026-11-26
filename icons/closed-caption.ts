import { arc, defineIcon, part, roundedRect } from '@castalia/dsl';

/**
 * Caption box on the landscape keyline (18.5×14.5 on centre, reach 4.5) holding "CC": two arcs open to the
 * right. 20 and up r 2.5 at x 8.75 / 15.25, open ±55°; 16 r 2.25 at 9 / 15, open ±65°, so the first C's
 * ends clear the second. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'closed-caption',
  tier: 'standard',
  tags: ['captions', 'subtitles', 'cc', 'accessibility', 'video', 'transcript'],
  category: 'media',
  parts: ({ p, s, stroke }) => {
    const c = stroke / s(1) > 2 ? { r: 2.25, x: [9, 15], open: 65 } : { r: 2.5, x: [8.75, 15.25], open: 55 };
    const letter = (x: number) => arc(p(x, 12), s(c.r), c.open, 360 - c.open);
    return {
      box: part([roundedRect(...p(2.75, 4.75), s(18.5), s(14.5), s(4.5))]),
      letters: part([letter(c.x[0]!), letter(c.x[1]!)]),
    };
  },
});
