import { container, defineIcon, line, part, path, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Open padlock: the shackle's right leg has swung free. Morph target of `lock`. */
export default defineIcon({
  id: 'lock-open',
  tier: 'standard',
  tags: ['unlocked', 'open', 'public', 'unsecure'],
  category: 'security',
  solid: true,
  parts: ({ p, s, r, solid, display }) => {
    // Rule 3: the keyhole is a lone short stem, so it sits on the 11.25 pixel column at UI sizes.
    const ax = display ? 12 : 11.25;
    const n = (v: number): number => s(v);
    // The free end stops 40° above horizontal, high over the body, so the opening reads at 16px.
    const a = (-40 * Math.PI) / 180;
    const ex = 12 + 3.75 * Math.cos(a);
    const ey = 7.5 + 3.75 * Math.sin(a);
    return {
      shackle: part(path(`M${n(8.25)} ${n(11.25)}V${n(7.5)}A${n(3.75)} ${n(3.75)} 0 0 1 ${n(ex)} ${n(ey)}`), {
        origin: p(8.25, 11.25),
      }),
      body: part([
        container(
          roundedRect(s(5.25), s(11.25), s(13.5), s(9), r.inner, {
            fill: true,
          }),
        ),
        solid ? roundedRect(s(ax - 1), s(14), s(2), s(3.5), r.detail, { hole: true }) : line(p(ax, 14.25), p(ax, 17.25)),
      ]),
    };
  },
  motion: {
    recipes: [nudge('shackle', [0, -1], 'state', 'release')],
    morphs: [
      {
        to: 'lock',
        parts: [
          { from: 'shackle', to: 'shackle' },
          { from: 'body', to: 'body' },
        ],
      },
    ],
  },
});
