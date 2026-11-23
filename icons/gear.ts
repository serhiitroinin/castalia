import { circle, defineIcon, motionCharacters, part, polygon } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Settings gear: six wide trapezoid teeth around a small hub. At 16px one tooth is about
 * two pixels wide and each gap opens to a clear pixel; eight teeth fill in, and five read
 * as a flower. The 2.5 hub keeps the ring between hub and roots at least one pixel. Teeth sit
 * at 0° and ±60°, so the side teeth fall on whole pixel columns and the top and bottom are flats.
 * Solid: filled wheel with the hub cut out.
 */
export default defineIcon({
  id: 'gear',
  tier: 'lean',
  tags: ['settings', 'preferences', 'cog', 'options', 'configure'],
  category: 'system',
  solid: true,
  parts: ({ p, s, r }) => {
    const c = 12;
    const outer = 9.25;
    const root = 6.5;
    const tipHalf = (14 * Math.PI) / 180;
    const rootHalf = (17 * Math.PI) / 180;
    const pts: [number, number, number][] = [];
    const at = (rad: number, a: number): readonly [number, number] => p(c + rad * Math.cos(a), c + rad * Math.sin(a));
    for (let k = 0; k < 6; k++) {
      const t = ((-60 + k * 60) * Math.PI) / 180;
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
            gap: { at: at(root, (-30 * Math.PI) / 180), mode: 'break' },
          }),
          circle(p(12, 12), s(2.5), { hole: true }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: {
    recipes: [
      {
        // Precise: advance exactly one tooth, so the rest pose is unchanged.
        name: 'turn',
        trigger: 'hover',
        character: 'precise',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 60 },
            ],
          },
        ],
      },
      {
        // Playful: two teeth with a spring overshoot.
        name: 'spin',
        trigger: 'hover',
        character: 'playful',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 120 },
            ],
          },
        ],
      },
      {
        name: 'busy',
        trigger: 'loop',
        tracks: [
          {
            part: 'wheel',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 60 },
            ],
          },
        ],
      },
    ],
  },
});
