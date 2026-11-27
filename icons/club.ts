import { defineIcon, geometry as G, part, path, transformPath, type Vec } from '@castalia/dsl';

/**
 * The three lobes (UI units, centrelines): equal circles, the top one on the axis, the two side ones level and
 * overlapping just enough to meet in a notch under the middle. The spread matches spade's heart (about 16.5 wide).
 */
const R = 4.35;
const TOP: Vec = [12, 7.35];
const LEFT: Vec = [8, 12.75];
const RIGHT: Vec = [16, 12.75];
/** spade's foot: half width and baseline, so the two black suits stand on the same foot. */
const FOOT = { half: 3.6, y: 20.75 } as const;

/** The two crossings of equal circles about `a` and `b` (radius R), the one on the left of a→b first. */
function crossings(a: Vec, b: Vec): [Vec, Vec] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const d = Math.hypot(dx, dy);
  const h = Math.sqrt(R * R - (d / 2) ** 2);
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [ux, uy] = [-dy / d, dx / d];
  return [
    [mx - h * ux, my - h * uy],
    [mx + h * ux, my + h * uy],
  ];
}

/** Path data for a clockwise arc of a lobe from `from` to `to`, whichever way round is longer than half. */
function lobeArc(c: Vec, from: Vec, to: Vec): string {
  const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]);
  let a1 = Math.atan2(to[1] - c[1], to[0] - c[0]);
  while (a1 <= a0) a1 += 2 * Math.PI;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const f = G.fmt;
  return `A${f(R)} ${f(R)} 0 ${large} 1 ${f(to[0])} ${f(to[1])}`;
}

/**
 * The club's outline in UI units: from the notch under the side lobes, clockwise round the left lobe, over the
 * top lobe and round the right lobe back to the notch, then spade's stem: straight down out of the notch,
 * sweeping out to the foot's corners.
 */
function clubD(): string {
  const f = G.fmt;
  const [, notch] = crossings(LEFT, RIGHT);
  const [leftTop] = crossings(LEFT, TOP);
  const [topRight] = crossings(TOP, RIGHT);
  const [nx, ny] = notch;
  const stem = FOOT.y - ny;
  const side = (dir: 1 | -1, back = false): string => {
    const c1 = `${f(nx + dir * 0.15)} ${f(ny + stem * 0.55)}`;
    const c2 = `${f(nx + dir * FOOT.half * 0.45)} ${f(FOOT.y - 0.1)}`;
    const end = `${f(nx + dir * FOOT.half)} ${f(FOOT.y)}`;
    return back ? `C${c2} ${c1} ${f(nx)} ${f(ny)}` : `C${c1} ${c2} ${end}`;
  };
  return (
    `M${f(nx)} ${f(ny)}` +
    lobeArc(LEFT, notch, leftTop) +
    lobeArc(TOP, leftTop, topRight) +
    lobeArc(RIGHT, topRight, notch) +
    side(1) +
    `L${f(nx - FOOT.half)} ${f(FOOT.y)}` +
    side(-1, true) +
    'Z'
  );
}

/**
 * Club: the card suit, three round lobes in a trefoil on spade's flared stem and foot, one continuous outline at
 * the black suits' size and weight. No solid.
 */
export default defineIcon({
  id: 'club',
  tier: 'standard',
  tags: ['cards', 'suit', 'poker', 'casino', 'playing card', 'clover'],
  category: 'shapes',
  parts: (ctx) => ({ club: part([path(transformPath(clubD(), { scale: ctx.s(1) }))]) }),
});
