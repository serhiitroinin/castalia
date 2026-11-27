import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Jigsaw piece (UI units, centrelines): a square body 13.25 wide, 13.5 tall in the live area's bottom-left corner
 * (x 2.75–16, y 7.75–21.25), squircle corners at reach 4.5, with a knob on the top edge and one on the right
 * edge, each reaching the live area's far side. A knob is a circle of radius `KNOB.r` whose centre sits
 * `KNOB.h` outside the edge, joined to the edge by fillets of radius `KNOB.f`, so it pinches into a neck.
 */
const BODY = { l: 2.75, t: 7.75, r: 16, b: 21.25, reach: 4.5 } as const;
const KNOB = { r: 2.75, h: 2.5, f: 0.75 } as const;

const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * Path data for a knob on an edge walked clockwise, in local (u, v) coordinates: u along the walk, v outward.
 * `at` maps local to UI units. Starts where the first fillet leaves the edge (the caller draws the line up to it).
 */
function knob(at: (u: number, v: number) => readonly [number, number]): { start: string; d: string; end: string } {
  const { r, h, f } = KNOB;
  const dx = Math.sqrt((r + f) ** 2 - (h - f) ** 2);
  // Tangent points on the knob: from its centre (0, h) toward each fillet centre (±dx, f).
  const L = r + f;
  const t1 = [(-dx * r) / L, h + ((f - h) * r) / L] as const;
  const t2 = [(dx * r) / L, t1[1]] as const;
  const pt = (q: readonly [number, number]) => at(q[0], q[1]).map(n).join(' ');
  return {
    start: pt([-dx, 0]),
    d: `A${n(f)} ${n(f)} 0 0 0 ${pt(t1)}A${n(r)} ${n(r)} 0 1 1 ${pt(t2)}A${n(f)} ${n(f)} 0 0 0 ${pt([dx, 0])}`,
    end: pt([dx, 0]),
  };
}

/** The piece's outline: body corners as squircles (handles 0.8 of the way to the vertex), knobs top and right. */
function pieceD(): string {
  const { l, t, r, b, reach: e } = BODY;
  const c = (ax: number, ay: number, vx: number, vy: number, bx: number, by: number) =>
    `C${n(ax + 0.8 * (vx - ax))} ${n(ay + 0.8 * (vy - ay))} ${n(bx + 0.8 * (vx - bx))} ${n(by + 0.8 * (vy - by))} ${n(bx)} ${n(by)}`;
  const top = knob((u, v) => [(l + r) / 2 + u, t - v]);
  const right = knob((u, v) => [r + v, (t + b) / 2 + u]);
  return [
    `M${n(l + e)} ${n(t)}`,
    `L${top.start}`,
    top.d,
    `L${n(r - e)} ${n(t)}`,
    c(r - e, t, r, t, r, t + e),
    `L${right.start}`,
    right.d,
    `L${n(r)} ${n(b - e)}`,
    c(r, b - e, r, b, r - e, b),
    `L${n(l + e)} ${n(b)}`,
    c(l + e, b, l, b, l, b - e),
    `L${n(l)} ${n(t + e)}`,
    c(l, t + e, l, t, l + e, t),
    'Z',
  ].join('');
}

/** Puzzle: a single jigsaw piece with knobs on two sides. Solid: the piece fills. Motion: it wiggles into place. */
export default defineIcon({
  id: 'puzzle',
  tier: 'standard',
  tags: ['jigsaw', 'piece', 'extension', 'plugin', 'addon', 'module'],
  category: 'dev',
  solid: true,
  parts: ({ s }) => ({
    piece: part([path(transformPath(pieceD(), { scale: s(1) }), { fill: true })]),
  }),
  motion: { recipes: [wiggle('piece')] },
});
