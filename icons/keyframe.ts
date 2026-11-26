import { defineIcon, line, part, path, smoothClosed, type Ctx, type ElementOptions, type Vec } from '@castalia/dsl';

/** Exponent of the soft diamond |x|^n + |y|^n = 1 (n = 1 is a sharp rhombus, 2 a circle), tips on the axes. */
export const EXP = 1.3;
/** Standalone size: tip to tip (centreline) at the full height of the live area less the tip overshoot. */
export const HEIGHT = 19.25;

const N = 160;
/** Unit outline of the soft diamond, tip to tip 2 (so `height / 2` scales it). */
const radius = (t: number, n = EXP): number => (Math.abs(Math.sin(t)) ** n + Math.abs(Math.cos(t)) ** n) ** (-1 / n);

/** Points of the soft diamond centred on `c` with centreline tip-to-tip `height`, in UI units. */
export function diamondPoints(c: Vec, height: number, n = EXP): Vec[] {
  const k = height / 2;
  return Array.from({ length: N }, (_, i) => {
    const t = (2 * Math.PI * i) / N;
    const r = radius(t, n) * k;
    return [c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)];
  });
}

/**
 * The family's soft diamond: one continuous curve, r = 1 + 0.16·cos 4θ, like triangle-alert's trigon. The
 * sides bow out a little and the tips stay pointed enough to read as a keyframe at 16px. Every keyframe-*
 * icon draws its diamond with this.
 */
export function keyframeDiamond({ p }: Ctx, c: Vec, height: number, options: ElementOptions = {}, n = EXP) {
  return smoothClosed(
    diamondPoints(c, height, n)
      .filter((_, i) => i % 4 === 0)
      .map(([x, y]) => p(x, y)),
    options,
  );
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Highlight: a short arc a stroke of ink inside the upper-left side (inset 3 at 24), through three points of
 * the inset curve between the left and top tips.
 */
function highlight({ p, s }: Ctx, c: Vec, height: number, inset: number) {
  const k = height / 2;
  const at = (deg: number): Vec => {
    const t = (deg * Math.PI) / 180;
    const r = radius(t) * k - inset;
    return [c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)];
  };
  const [a, b, d] = [at(-64), at(-45), at(-26)];
  // Circle through the three points.
  const D = 2 * (a[0] * (b[1] - d[1]) + b[0] * (d[1] - a[1]) + d[0] * (a[1] - b[1]));
  const sq = (q: Vec) => q[0] * q[0] + q[1] * q[1];
  const ux = (sq(a) * (b[1] - d[1]) + sq(b) * (d[1] - a[1]) + sq(d) * (a[1] - b[1])) / D;
  const uy = (sq(a) * (d[0] - b[0]) + sq(b) * (a[0] - d[0]) + sq(d) * (b[0] - a[0])) / D;
  const R = Math.hypot(a[0] - ux, a[1] - uy);
  const [ax, ay] = p(r2(a[0]), r2(a[1]));
  const [dx, dy] = p(r2(d[0]), r2(d[1]));
  return path(`M${ax} ${ay}A${r2(s(R))} ${r2(s(R))} 0 0 1 ${dx} ${dy}`, { min: 24 });
}

/**
 * Keyframe: one soft diamond on the canvas centre (a continuous r = 1 + 0.16·cos 4θ curve, 19.25 tip to
 * tip), with the house highlight inside its upper-left side from 24px. Outline only.
 */
export default defineIcon({
  id: 'keyframe',
  tier: 'standard',
  tags: ['animation', 'timeline', 'diamond', 'motion', 'tween', 'frame'],
  category: 'media',
  parts: (ctx) => ({
    diamond: part([keyframeDiamond(ctx, [12, 12], HEIGHT, { overshoot: true }), highlight(ctx, [12, 12], HEIGHT, 3.25)]),
  }),
});

/** Diamond of the keyframe-align-* icons: tip to tip 9 (centreline), under half the standalone keyframe. */
export const ALIGN_HEIGHT = 9;
/**
 * Its exponent: pointier than the standalone's, because at this size the stroke rounds the tips off and the
 * 1.3 diamond reads as a ring at 16px.
 */
export const ALIGN_EXP = 1.12;

/**
 * Keyframe on alignment guides: the small soft diamond on the centre, with guide stubs from the live edge
 * (centreline at 2, as other libraries' stubs) along the horizontal and / or vertical axis. Each stub stops one
 * badge gap (1.5) of ink short of the diamond's tip at every size, so it is longest at 24 and shortest at 16.
 */
export function keyframeAlignParts(ctx: Ctx, axes: { horizontal?: boolean; vertical?: boolean }) {
  const { p, s, stroke, grid } = ctx;
  const tip = 12 - ALIGN_HEIGHT / 2;
  const end = r2(tip - (stroke + grid.badge.gap) / s(1));
  const from = grid.padding / s(1);
  const guides = [
    ...(axes.horizontal ? [line(p(from, 12), p(end, 12)), line(p(24 - end, 12), p(24 - from, 12))] : []),
    ...(axes.vertical ? [line(p(12, from), p(12, end)), line(p(12, 24 - end), p(12, 24 - from))] : []),
  ];
  return {
    diamond: part([keyframeDiamond(ctx, [12, 12], ALIGN_HEIGHT, {}, ALIGN_EXP)], { origin: p(12, 12) }),
    guides: part(guides),
  };
}
