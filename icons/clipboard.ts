import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';

type P = readonly [number, number, number?];
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * Open path through `pts` with squircle corners (reach `r` along each edge, handles 0.8 to the vertex).
 * Written out because the board's top edge is short beside the clip, and the polyline clamp (45% of an
 * edge) would tighten the top corners; visually that edge runs on under the clip.
 */
function squirclePath(pts: readonly P[]): string {
  let d = `M${n(pts[0]![0])} ${n(pts[0]![1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, y, r = 0] = pts[i]!;
    const next = pts[i + 1];
    if (!r || !next) {
      d += `L${n(x)} ${n(y)}`;
      continue;
    }
    const [px, py] = pts[i - 1]!;
    const u = (ax: number, ay: number): [number, number] => {
      const l = Math.hypot(ax - x, ay - y);
      return [(ax - x) / l, (ay - y) / l];
    };
    const [ix, iy] = u(px, py);
    const [ox, oy] = u(next[0], next[1]);
    const a = [x + ix * r, y + iy * r], b = [x + ox * r, y + oy * r];
    const k = 0.2 * r;
    if (Math.hypot(a[0]! - px, a[1]! - py) > 1e-6) d += `L${n(a[0]!)} ${n(a[1]!)}`;
    d += `C${n(x + ix * k)} ${n(y + iy * k)} ${n(x + ox * k)} ${n(y + oy * k)} ${n(b[0]!)} ${n(b[1]!)}`;
  }
  return d;
}

// Board 15.5×16 (reach 3.5 at the top, 4.5 at the bottom), its top edge at 5.25; clip 7.5×5 (reach 1.5)
// centred on that edge, so half of it stands above the board.
const board = { x0: 4.25, y0: 5.25, x1: 19.75, y1: 21.25, rt: 3.5, rb: 4.5 };
const clip = { x0: 8.25, y0: 2.75, x1: 15.75, y1: 7.75, r: 1.5 };

/**
 * Clipboard: a soft board whose top edge runs into the sides of a wide clip that straddles it. The clip
 * keeps an open counter at 16px (5 tall: 2.75 of counter at the 16px stroke).
 * Solid: board and clip filled as one silhouette, with the clip's lower outline cut into the board
 * as a groove so the clip still reads as its own piece.
 */
export default defineIcon({
  id: 'clipboard',
  tier: 'standard',
  tags: ['paste', 'board', 'notes', 'checklist', 'task'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const { x0, y0, x1, y1, rt, rb } = board;
    const around: P[] = [
      [clip.x0, y0],
      [x0, y0, rt],
      [x0, y1, rb],
      [x1, y1, rb],
      [x1, y0, rt],
      [clip.x1, y0],
    ];
    if (solid) {
      return {
        board: part([
          path(T(`${squirclePath([...around, [clip.x1, clip.y0, clip.r], [clip.x0, clip.y0, clip.r], [clip.x0, y0]])}Z`), { fill: true }),
          // The clip's lower half, cut out of the board as a groove so the clip stays its own shape.
          path(T(squirclePath([[clip.x0, y0], [clip.x0, clip.y1, clip.r], [clip.x1, clip.y1, clip.r], [clip.x1, y0]])), { knock: true }),
        ]),
      };
    }
    return {
      board: part([path(T(squirclePath(around)))]),
      clip: part([roundedRect(...p(clip.x0, clip.y0), s(clip.x1 - clip.x0), s(clip.y1 - clip.y0), s(clip.r))]),
    };
  },
});
