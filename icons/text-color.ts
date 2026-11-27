import { defineIcon, part, roundedRect } from '@castalia/dsl';
import { letterA } from './type.ts';

/**
 * Text-color: type.ts's A (cap 2.5–12.25, feet 10.5 apart) over a colour swatch, a landscape squircle bar
 * (x 3.5–20.5, y 16.75–21.25, reach 2) that holds the colour in use. The swatch is a box, not a rule, so it
 * stays apart from baseline (an A on a line); its 4.5 height keeps a stroke of air inside at 16. No solid.
 */
export default defineIcon({
  id: 'text-color',
  tier: 'standard',
  tags: ['font color', 'text colour', 'color', 'highlight', 'format', 'typography'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      letter: part(letterA(ctx, { x: 12, t: 2.5, b: 12.25, half: 5.25 })),
      swatch: part([roundedRect(...p(3.5, 16.75), s(17), s(4.5), s(2))]),
    };
  },
});
