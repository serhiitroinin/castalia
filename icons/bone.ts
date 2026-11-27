import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The bone (UI units, centrelines), level about (12, 12) before turning 45°: a shaft 4.5 across ending in two round
 * knuckles each side (radius 2.5, centres 7 out and 2.25 off the axis), notched between them.
 */
export const BONE = { half: 2.25, knuckle: 2.5, out: 7 } as const;

/** Bone outline path data, level about (12, 12). */
export function boneD(): string {
  const { half: h, knuckle: k, out: o } = BONE;
  const j = o - Math.sqrt(k * k - 0 * 0); // shaft meets each knuckle at its inner extreme (centre on the shaft line)
  const n = o + Math.sqrt(k * k - h * h); // notch between the two knuckles
  const P = (x: number, y: number): string => `${12 + x} ${12 + y}`;
  return (
    `M${P(-j, -h)}H${12 + j}A${k} ${k} 0 1 1 ${P(n, 0)}A${k} ${k} 0 1 1 ${P(j, h)}` +
    `H${12 - j}A${k} ${k} 0 1 1 ${P(-n, 0)}A${k} ${k} 0 1 1 ${P(-j, -h)}Z`
  );
}

const turned = ({ s }: Ctx, d: string): string => transformPath(d, { rotate: -45, scale: s(1) });

/**
 * Bone: a dog-bone at 45° (bottom left to top right) with two round knuckles each end, notched between them.
 * Solid: filled.
 */
export default defineIcon({
  id: 'bone',
  tier: 'standard',
  tags: ['skeleton', 'fracture', 'orthopedic', 'dog', 'pet', 'treat'],
  category: 'health',
  solid: true,
  parts: (ctx) => ({ bone: part([path(turned(ctx, boneD()), { fill: true })], { origin: ctx.p(12, 12) }) }),
});
