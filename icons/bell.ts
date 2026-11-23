import { arc, defineIcon, line, part, path } from '@castalia/dsl';

/** Notification bell. Rings on hover: body swings from its crown, clapper swings from the rim. */
export default defineIcon({
  id: 'bell',
  tier: 'standard',
  tags: ['notification', 'alert', 'reminder', 'alarm'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const dome =
      `M${n(5.5)} ${n(16.5)}C${n(6.5)} ${n(15)} ${n(6.5)} ${n(13.5)} ${n(6.5)} ${n(9.5)}` +
      `A${n(5.5)} ${n(5.5)} 0 0 1 ${n(17.5)} ${n(9.5)}` +
      `C${n(17.5)} ${n(13.5)} ${n(17.5)} ${n(15)} ${n(18.5)} ${n(16.5)}` +
      (solid ? 'Z' : '');
    return {
      body: part(
        [
          path(dome, { fill: true, gap: { at: p(18.5, 16.5), mode: 'meet' } }),
          line(p(3.5, 16.5), p(20.5, 16.5)),
        ],
        { origin: p(12, 4) },
      ),
      clapper: part(arc(p(12, 19.5), s(1.6), 0, 180), { origin: p(12, 16.5) }),
    };
  },
  motion: {
    recipes: [
      {
        name: 'ring',
        trigger: 'hover',
        stagger: 40,
        tracks: [
          {
            part: 'body',
            property: 'rotate',
            duration: 'lg',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.2, value: 14 },
              { at: 0.45, value: -10 },
              { at: 0.7, value: 5 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'clapper',
            property: 'rotate',
            duration: 'lg',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.25, value: -18 },
              { at: 0.5, value: 14 },
              { at: 0.75, value: -6 },
              { at: 1, value: 0 },
            ],
          },
        ],
      },
    ],
  },
});
