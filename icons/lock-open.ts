import { container, defineIcon, line, part, path, roundedRect } from '@castalia/dsl';

/** Open padlock: the shackle's right leg has swung free. Morph target of `lock`. */
export default defineIcon({
  id: 'lock-open',
  tier: 'standard',
  tags: ['unlocked', 'open', 'public', 'unsecure'],
  category: 'security',
  solid: true,
  parts: ({ p, s, r, solid }) => {
    const n = (v: number): number => s(v);
    const a = (-30 * Math.PI) / 180;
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
        solid ? roundedRect(s(11), s(14), s(2), s(3.5), r.detail, { hole: true }) : line(p(12, 14.75), p(12, 16.75)),
      ]),
    };
  },
});
