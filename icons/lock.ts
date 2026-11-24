import { circle, container, defineIcon, dot, part, path, roundedRect } from '@castalia/dsl';

/**
 * Padlock: a body on the full 3.75..20.25 width and 10.5 tall, a round shackle whose legs stand on
 * the body top at the pixel columns 8.25 / 15.75, and a keyhole dot (r 1.5) small enough to leave
 * air round it at 16px. The body is wide enough that the house chamfer (leg 3) starts at 17.25, a
 * clear pixel right of the shackle's right leg, so both legs land on the flat top. Pairs with `lock-open`.
 */
export default defineIcon({
  id: 'lock',
  tier: 'standard',
  tags: ['secure', 'private', 'password', 'locked', 'security'],
  category: 'security',
  solid: true,
  parts: ({ p, s, r, solid }) => {
    const n = (v: number): number => s(v);
    return {
      shackle: part(
        path(`M${n(8.25)} ${n(9.75)}V${n(6.75)}A${n(3.75)} ${n(3.75)} 0 0 1 ${n(15.75)} ${n(6.75)}V${n(9.75)}`),
        { origin: p(8.25, 9.75) },
      ),
      body: part([
        container(
          roundedRect(s(3.75), s(9.75), s(16.5), s(10.5), r.outer, {
            fill: true,
            gap: { at: p(20.25, 15), mode: 'break', priority: 1 },
          }),
        ),
        solid ? circle(p(12, 15), s(1.875), { hole: true }) : dot(p(12, 15), s(1.5)),
      ]),
    };
  },
  motion: {
    recipes: [
      {
        name: 'unlock',
        trigger: 'state',
        tracks: [
          {
            part: 'shackle',
            property: 'translate',
            duration: 'sm',
            easing: 'ease.out',
            keyframes: [
              { at: 0, value: [0, 0] },
              { at: 1, value: [0, -1] },
            ],
          },
        ],
      },
    ],
    morphs: [
      {
        to: 'lock-open',
        parts: [
          { from: 'shackle', to: 'shackle' },
          { from: 'body', to: 'body' },
        ],
      },
    ],
  },
});
