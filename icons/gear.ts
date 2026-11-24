import { circle, defineIcon, motionCharacters, part, polygon } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Settings gear: six wide square teeth around a small hub (rule 4: outer 9.25, root 6.5,
 * hub 2.5). The tooth tips span ±13° and the roots ±18°, so a tooth is about 4.1 wide at both
 * ends: the flanks run parallel, each tooth is a square block with small detail fillets on the tip,
 * and the wheel reads as machined, not as a six-petal flower (tips wider than roots flared like
 * petals at 48px). The valleys stay 24° wide at the root, so teeth never merge at 16px on light or
 * dark. The 2.5 hub keeps the ring between hub and roots wide enough to stay open at 16px. Every corner is
 * softened on purpose, so the gear carries no signature (rulebook, fully rounded forms). Teeth
 * sit at 0° and ±60° (exact 60° steps), so the side teeth fall on whole pixel columns and the top
 * and bottom are flats. Solid: filled wheel with the hub cut out.
 */
const V = { tip: 13, root: 18, hub: 2.5 } as const;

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
    const tipHalf = (V.tip * Math.PI) / 180;
    const rootHalf = (V.root * Math.PI) / 180;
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
            signature: 'none',
            gap: { at: at(root, (-30 * Math.PI) / 180), mode: 'break' },
          }),
          circle(p(12, 12), s(V.hub), { hole: true }),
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
