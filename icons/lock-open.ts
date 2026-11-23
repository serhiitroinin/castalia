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
    const a = (-30 * Math.PI) / 180;
    const ex = 12 + 5.25 * Math.cos(a);
    const ey = 8.25 + 5.25 * Math.sin(a);
    return {
      shackle: part(path(`M${n(6.75)} ${n(11.25)}V${n(8.25)}A${n(5.25)} ${n(5.25)} 0 0 1 ${n(ex)} ${n(ey)}`), {
        origin: p(6.75, 11.25),
      }),
      body: part([
        container(
          roundedRect(s(3.75), s(11.25), s(16.5), s(9), r.inner, {
            fill: true,
          }),
        ),
        solid ? roundedRect(s(ax - 1), s(14), s(2), s(3.5), r.detail, { hole: true }) : line(p(ax, 14.75), p(ax, 16.75)),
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
