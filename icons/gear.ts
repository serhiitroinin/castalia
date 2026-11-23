import { circle, defineIcon, part, polygon } from '@castalia/dsl';

/**
 * Settings gear: six trapezoid teeth around a round hub. Six (not eight) so the
 * tooth gaps stay open at 16px. Solid: filled wheel with the hub cut out.
 */
export default defineIcon({
  id: 'gear',
  tier: 'lean',
  tags: ['settings', 'preferences', 'cog', 'options', 'configure'],
  category: 'system',
  solid: true,
  parts: ({ p, s, r }) => {
    const c = 12;
    const outer = 9.125;
    const root = 6.75;
    const tipHalf = (11 * Math.PI) / 180;
    const rootHalf = (19 * Math.PI) / 180;
    const pts: [number, number, number][] = [];
    const at = (rad: number, a: number): readonly [number, number] => p(c + rad * Math.cos(a), c + rad * Math.sin(a));
    for (let k = 0; k < 6; k++) {
      const t = ((-90 + k * 60) * Math.PI) / 180;
      pts.push([...at(root, t - rootHalf), r.detail]);
      pts.push([...at(outer, t - tipHalf), r.detail]);
      pts.push([...at(outer, t + tipHalf), r.detail]);
      pts.push([...at(root, t + rootHalf), r.detail]);
    }
    return {
      wheel: part(
        [
          polygon(pts, {
            fill: true,
            gap: { at: at(root, (-60 * Math.PI) / 180), mode: 'break' },
          }),
          circle(p(12, 12), s(3), { hole: true }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
