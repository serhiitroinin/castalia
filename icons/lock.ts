import { container, defineIcon, line, part, path, roundedRect } from '@castalia/dsl';

/** Padlock: landscape body, round shackle, keyhole. Pairs with `lock-open` (state morph). */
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
        path(`M${n(6.75)} ${n(11.25)}V${n(8.25)}A${n(5.25)} ${n(5.25)} 0 0 1 ${n(17.25)} ${n(8.25)}V${n(11.25)}`),
        { origin: p(6.75, 11.25) },
      ),
      body: part([
        container(
          roundedRect(s(3.75), s(11.25), s(16.5), s(9), r.inner, {
            fill: true,
            gap: { at: p(20.25, 15.75), mode: 'break', priority: 1 },
          }),
        ),
        solid ? roundedRect(s(ax - 1), s(14), s(2), s(3.5), r.detail, { hole: true }) : line(p(ax, 14.75), p(ax, 16.75)),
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
