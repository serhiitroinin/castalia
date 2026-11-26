import { defineIcon, part, polyline, roundedRect } from '@castalia/dsl';

/** Screen: the landscape keyline (ink 20×16), reach 4.5 like switch-camera's body. */
const BOX = { x: 2.75, y: 4.75, w: 18.5, h: 14.5, reach: 4.5 } as const;
/** Corner marks: elbows 4.75 in from the box's corners (two 16px strokes clear of it), arms 3. */
const INSET = 4.75;
const ARM = 3;

/**
 * Aspect ratio: a landscape squircle with two corner marks inside, top right and bottom left, each
 * pointing out to the corner it measures. Elbows soft (reach 1.2). Solid: filled box, marks cut out.
 */
export default defineIcon({
  id: 'aspect-ratio',
  tier: 'standard',
  tags: ['ratio', 'resize', 'dimensions', 'frame', 'screen', 'proportions'],
  category: 'media',
  solid: true,
  parts: ({ p, s }) => {
    const { x, y, w, h, reach } = BOX;
    const l = x + INSET;
    const t = y + INSET;
    const r = x + w - INSET;
    const b = y + h - INSET;
    return {
      box: part([roundedRect(...p(x, y), s(w), s(h), s(reach), { fill: true })]),
      marks: part([
        polyline([p(r - ARM, t), [...p(r, t), s(1.2)], p(r, t + ARM)], { knock: true }),
        polyline([p(l, b - ARM), [...p(l, b), s(1.2)], p(l + ARM, b)], { knock: true }),
      ]),
    };
  },
});
