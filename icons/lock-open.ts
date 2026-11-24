import { circle, container, defineIcon, dot, part, path, roundedRect } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Open padlock: the `lock` body (full width, so the chamfer sits clear of the free end) and keyhole
 * dot; the shackle keeps its left leg on the body and
 * its free end comes round the arc to 20° above horizontal, well clear of the body top, so the opening reads at 16px.
 * Morph target of `lock`.
 */
export default defineIcon({
  id: 'lock-open',
  tier: 'standard',
  tags: ['unlocked', 'open', 'public', 'unsecure'],
  category: 'security',
  solid: true,
  parts: ({ p, s, r, solid }) => {
    const n = (v: number): number => s(v);
    // The free end comes round to 20° above horizontal, so the hook reads as a hook (not a speck)
    // and still stops well over a pixel and a half above the body top at 16px.
    const a = (-20 * Math.PI) / 180;
    const ex = 12 + 3.75 * Math.cos(a);
    const ey = 6.75 + 3.75 * Math.sin(a);
    return {
      shackle: part(path(`M${n(8.25)} ${n(9.75)}V${n(6.75)}A${n(3.75)} ${n(3.75)} 0 0 1 ${n(ex)} ${n(ey)}`), {
        origin: p(8.25, 9.75),
      }),
      body: part([
        container(roundedRect(s(3.75), s(9.75), s(16.5), s(10.5), r.outer, { fill: true })),
        solid ? circle(p(12, 15), s(1.875), { hole: true }) : dot(p(12, 15), s(1.5)),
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
