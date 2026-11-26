import { circle, defineIcon, line, part, polarPoints, smoothClosed, type Vec } from '@castalia/dsl';

/** The neck axis, up and to the right. */
const AXIS: Vec = [Math.SQRT1_2, -Math.SQRT1_2];
const along = (c: Vec, d: number): Vec => [c[0] + AXIS[0] * d, c[1] + AXIS[1] * d];

/** Lower bout (radius 5.5) low left, upper bout (radius 3.75) 7 along the axis. */
const LOWER = { c: [8.25, 15.75] as Vec, r: 5.5 };
const UPPER = { c: along(LOWER.c, 7), r: 3.75 };
/** The waist point both bouts contain, so the body is star-shaped about it. */
const WAIST = along(LOWER.c, 4.5);

/** Distance from WAIST along `dir` to the edge of a bout. */
function reach(b: { c: Vec; r: number }, dir: Vec): number {
  const dx = b.c[0] - WAIST[0];
  const dy = b.c[1] - WAIST[1];
  const dot = dx * dir[0] + dy * dir[1];
  return dot + Math.sqrt(b.r * b.r - (dx * dx + dy * dy) + dot * dot);
}

/** Smooth maximum: the two bouts melt into a soft waist instead of meeting at a notch. */
const softMax = (a: number, b: number, k = 6): number => Math.log(Math.exp(k * a) + Math.exp(k * b)) / k;

/**
 * Guitar: a figure-eight body tilted 45°, a sound hole on the lower bout, and the neck running up to
 * the top right corner, capped by a short headstock bar across it. No solid, no motion.
 */
export default defineIcon({
  id: 'guitar',
  tier: 'rich',
  tags: ['instrument', 'music', 'acoustic', 'strings', 'band', 'play'],
  category: 'media',
  solid: false,
  parts: ({ p, s, stroke }) => {
    const outline = polarPoints(WAIST, (t) => {
      const dir: Vec = [Math.sin(t), -Math.cos(t)];
      return softMax(reach(LOWER, dir), reach(UPPER, dir));
    }, 72).map((v) => p(...v));
    const big = stroke / s(1) > 2;
    const hole = along(LOWER.c, big ? -0.25 : 0.5);
    const neckFrom = along(UPPER.c, UPPER.r);
    const head = along(UPPER.c, UPPER.r + 4.5);
    const headTip = along(UPPER.c, UPPER.r + 6.5);
    const across: Vec = [Math.SQRT1_2 * 1.75, Math.SQRT1_2 * 1.75];
    return {
      body: part([smoothClosed(outline), circle(p(...hole), s(big ? 1.25 : 1.5))]),
      neck: part([
        line(p(...neckFrom), p(...headTip)),
        line(p(head[0] - across[0], head[1] - across[1]), p(head[0] + across[0], head[1] + across[1])),
      ]),
    };
  },
});
