import { defineIcon, dot, line, part, path } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** Dial centre and radius (UI units): a circle cut by a chord at 30° below centre, so the face is 240° of arc. */
const C = [12, 14] as const;
const R = 9;
/** Needle length and angle (screen degrees, -45 is up and to the right). */
const NEEDLE = { len: 5.5, deg: -45 } as const;

/** Gauge: a dial face with a needle swung right. Solid: the face fills and the needle and its hub are cut out. */
export default defineIcon({
  id: 'gauge',
  tier: 'standard',
  tags: ['gauge', 'speedometer', 'meter', 'dial', 'performance', 'speed'],
  category: 'data-charts',
  solid: true,
  parts: ({ p, s }) => {
    const at = (r: number, deg: number) => {
      const a = (deg * Math.PI) / 180;
      return p(C[0] + r * Math.cos(a), C[1] + r * Math.sin(a));
    };
    const pt = (v: readonly [number, number]) => v.map((n) => +n.toFixed(3)).join(' ');
    const r = s(R);
    return {
      face: part([path(`M${pt(at(R, 150))}A${r} ${r} 0 1 1 ${pt(at(R, 30))}Z`, { fill: true })]),
      needle: part([line(p(...C), at(NEEDLE.len, NEEDLE.deg), { knock: true }), dot(p(...C), undefined, { knock: true })], {
        origin: p(...C),
      }),
    };
  },
  motion: { recipes: [turn('needle', -60, 'reveal', 'sweep')] },
});
