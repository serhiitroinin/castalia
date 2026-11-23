import { container, defineIcon, line, part, path, roundedRect } from '@castalia/dsl';

/** Padlock: 3:2 body, a tall round shackle on legs at the pixel columns 8.25 / 15.75, keyhole. Pairs with `lock-open` (state morph). */
export default defineIcon({
  id: 'lock',
  tier: 'standard',
  tags: ['secure', 'private', 'password', 'locked', 'security'],
  category: 'security',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // Rule 3: the keyhole is a lone short stem, so it sits on the 11.25 pixel column at UI sizes.
    const ax = display ? 12 : 11.25;
    const n = (v: number): number => s(v);
    return {
      shackle: part(
        path(`M${n(8.25)} ${n(11.25)}V${n(7.5)}A${n(3.75)} ${n(3.75)} 0 0 1 ${n(15.75)} ${n(7.5)}V${n(11.25)}`),
        { origin: p(8.25, 11.25) },
      ),
      body: part([
        container(
          roundedRect(s(5.25), s(11.25), s(13.5), s(9), r.inner, {
            fill: true,
            gap: { at: p(18.75, 15.75), mode: 'break', priority: 1 },
          }),
        ),
        solid ? roundedRect(s(ax - 1), s(14), s(2), s(3.5), r.detail, { hole: true }) : line(p(ax, 14.25), p(ax, 17.25)),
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
