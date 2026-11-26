import { defineIcon, part, polarPoints, smoothClosed, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Seal centre (UI units). */
export const SEAL_C: Vec = [12, 12];

/**
 * The seal's scallops: r(θ) = mid + depth·cos 8θ, eight soft lobes (one at 12 o'clock), one continuous
 * curve rather than arcs meeting in points. Lobe tips sit half a stroke inside the circle keyline (ink
 * 20 wide at 24); valleys 1.7 lower. 16 (stroke 2.25): the lobes are shallower so the valleys stay open.
 */
export const SEAL = { lobes: 8, mid: 8.4, depth: 0.85 } as const;
const sealFor = (k: number) => (k > 2 ? { mid: 8.2, depth: 0.7 } : { mid: SEAL.mid, depth: SEAL.depth });

/** Radius of the seal's centreline at angle `theta` (θ = 0 up, clockwise), UI units, for stroke `k`. */
export const sealR = (k: number) => {
  const { mid, depth } = sealFor(k);
  return (theta: number): number => mid + depth * Math.cos(SEAL.lobes * theta);
};

/** Inner radius of the seal (valley centreline), UI units, for stroke `k`. */
export const sealValley = (k: number): number => {
  const { mid, depth } = sealFor(k);
  return mid - depth;
};

/** The scalloped seal outline for this size (`fill` for the solid). Shared by every badge-* icon. */
export function sealOutline({ p, s, stroke }: Ctx, options: { fill?: boolean } = {}): Element {
  const r = sealR(stroke / s(1));
  return smoothClosed(polarPoints(p(...SEAL_C), (t) => s(r(t)), 96), options);
}

/**
 * Badge: the verified seal, a round outline with eight soft scallops, empty inside. Solid: filled.
 * The base of badge-check and badge-alert.
 */
export default defineIcon({
  id: 'badge',
  tier: 'lean',
  tags: ['seal', 'verified', 'emblem', 'rosette', 'stamp', 'sticker'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({ seal: part([sealOutline(ctx, { fill: true })], { origin: ctx.p(...SEAL_C) }) }),
});
