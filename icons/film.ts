import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/** Landscape strip on the 20×16 keyline (ink): the centreline sits half a stroke inside. */
const BOX = { x: 2.75, y: 4.75, w: 18.5, h: 14.5 } as const;
/** Sprocket rows: 4.5 deep (a stroke of ink gap from the box edge at 16px). */
const ROW = 4.5;
/** Sprocket dividers across each row: three cells from 20px; at 16 one divider (two cells) keeps the ink near the set's. */
const ticksFor = (stroke: number): readonly number[] => (stroke > 2 ? [12] : [9.25, 14.75]);

/**
 * Film: a landscape strip (reach 3.5: film is stiffer than a card) with a sprocket row along the top and
 * bottom, each cut into three cells by two ticks (two cells at 16px), around one frame. Solid: filled strip with the row
 * edges and ticks cut out.
 */
export default defineIcon({
  id: 'film',
  tier: 'standard',
  tags: ['movie', 'video', 'cinema', 'filmstrip', 'reel', 'clip'],
  category: 'media',
  solid: true,
  parts: ({ p, s, r, stroke }) => {
    const top = BOX.y + ROW;
    const bottom = BOX.y + BOX.h - ROW;
    const right = BOX.x + BOX.w;
    return {
      strip: part([roundedRect(...p(BOX.x, BOX.y), s(BOX.w), s(BOX.h), r.inner, { fill: true })]),
      rows: part([line(p(BOX.x, top), p(right, top), { knock: true }), line(p(BOX.x, bottom), p(right, bottom), { knock: true })]),
      sprockets: part(
        ticksFor(stroke / s(1)).flatMap((x) => [line(p(x, BOX.y), p(x, top), { knock: true }), line(p(x, bottom), p(x, BOX.y + BOX.h), { knock: true })]),
      ),
    };
  },
});
