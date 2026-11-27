import { defineIcon, dot, line, part, polygon, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * Label-important: a tag (centrelines 3–21.25, its body square-ended on the left and coming to a soft point on
 * the right) holding triangle-alert's exclamation. The left end is straight, not notched, so the tag reads as a
 * label and not as a chevron; the mark says important. Body corners reach 3.5, shoulders and point 2. 16: the tag
 * grows to 4–20 and the stem shortens to 3.5 so the mark keeps a stroke of air to the tag. No solid.
 */
export default defineIcon({
  id: 'label-important',
  tier: 'standard',
  tags: ['important', 'label', 'priority', 'tag', 'marker', 'flag'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const small = is16(ctx);
    const [top, bottom] = small ? [4, 20] : [4.5, 19.5];
    const shoulder = 14.5;
    const stem = small ? 3.5 : 4.5;
    const gap = 3.05; // triangle-alert's dot gap
    const mx = 10.5;
    const my = 12 - (stem + gap) / 2;
    return {
      label: part(
        [
          polygon([
            [...p(3, top), s(3.5)],
            [...p(shoulder, top), s(2)],
            [...p(21.25, 12), s(2)],
            [...p(shoulder, bottom), s(2)],
            [...p(3, bottom), s(3.5)],
          ]),
        ],
        { origin: p(12, 12) },
      ),
      mark: part([line(p(mx, my), p(mx, my + stem)), dot(p(mx, my + stem + gap))], { origin: p(mx, 12) }),
    };
  },
});
