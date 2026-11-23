import { circle, defineIcon, part, path } from '@castalia/dsl';

/** Eye: almond from two mirrored cubics, round pupil. State: the lid blinks (pairs with `eye-off`). */
export default defineIcon({
  id: 'eye',
  tier: 'lean',
  tags: ['view', 'show', 'visible', 'see', 'preview', 'watch'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const l = 2.875;
    const rgt = 21.125;
    const almond = `M${n(l)} ${n(12)}C${n(5.5)} ${n(4.5)} ${n(18.5)} ${n(4.5)} ${n(rgt)} ${n(12)}C${n(18.5)} ${n(19.5)} ${n(5.5)} ${n(19.5)} ${n(l)} ${n(12)}Z`;
    return {
      eye: part([path(almond, { fill: true }), circle(p(12, 12), s(3), { hole: true })], { origin: p(12, 12) }),
    };
  },
  motion: {
    recipes: [
      {
        name: 'blink',
        trigger: 'state',
        tracks: [
          {
            part: 'eye',
            property: 'scale',
            duration: 'sm',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: 1 },
              { at: 0.5, value: 0.85 },
              { at: 1, value: 1 },
            ],
          },
        ],
      },
    ],
  },
});
