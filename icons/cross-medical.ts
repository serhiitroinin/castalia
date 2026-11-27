import { defineIcon, line, part, polygon, type Ctx, type Element, type ElementOptions, type Vec } from '@castalia/dsl';

/** Arm half-width as a share of the arm reach: a stout cross, arms a little wider than a third of the reach. */
export const ARM = 0.36;

/**
 * The medical cross about `c` (UI units): arms `reach` from the centre to the end's centreline, `half` wide either
 * side of the axis. Arm ends get soft corners (reach 2, 1.5 on small crosses), the four inner corners tight
 * joints (1.2). When the arm is too narrow to stay hollow at this stroke (inside a container, at 16) it falls back
 * to two crossed strokes of the same reach, which read as the same mark.
 * `options` go on the shape (`fill` / `knock`), or on both strokes in the fallback.
 */
export function medicalCross(
  ctx: Ctx,
  c: Vec,
  reach: number,
  { half = reach * ARM, ...options }: ElementOptions & { half?: number } = {},
): Element[] {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const [x, y] = c;
  if (2 * half - k < k) {
    const o = { ...options, fill: false };
    return [line(p(x - reach, y), p(x + reach, y), o), line(p(x, y - reach), p(x, y + reach), o)];
  }
  const R = s(reach >= 7 ? 2 : 1.5);
  const J = s(1.2);
  const a = half;
  const e = reach;
  return [
    polygon(
      [
        [...p(x - a, y - e), R],
        [...p(x + a, y - e), R],
        [...p(x + a, y - a), J],
        [...p(x + e, y - a), R],
        [...p(x + e, y + a), R],
        [...p(x + a, y + a), J],
        [...p(x + a, y + e), R],
        [...p(x - a, y + e), R],
        [...p(x - a, y + a), J],
        [...p(x - e, y + a), R],
        [...p(x - e, y - a), R],
        [...p(x - a, y - a), J],
      ],
      options,
    ),
  ];
}

/**
 * Cross-medical: the health cross, a hollow plus with stout arms (reach 9, half-width 3.25) and soft arm ends,
 * tight inner joints. The shared mark for first-aid-kit, briefcase-medical, hospital and ambulance.
 * Solid: filled.
 */
export default defineIcon({
  id: 'cross-medical',
  tier: 'standard',
  tags: ['medical', 'health', 'first aid', 'hospital', 'pharmacy', 'emergency'],
  category: 'health',
  solid: true,
  parts: (ctx) => ({
    cross: part(medicalCross(ctx, [12, 12], 9, { half: 3.25, fill: true }), { origin: ctx.p(12, 12) }),
  }),
});
