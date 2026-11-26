import { defineIcon, elementGeometry, geometry as G, line, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { cameraBody, cameraParts, clearOf } from './camera.ts';
import { markArm } from './circle-plus.ts';

/**
 * Corner modifier: centre and arm length (UI units). circle-plus's mark cut down to arms 2.75. It takes
 * the flash's place at the top right, beside the hump: the plus reads as "add a shot", and the floor
 * stays whole under the lens.
 */
const CORNER: Vec = [19, 5];
const ARM = markArm - 1.25;

const plusLines = ({ p }: Ctx): Element[] => {
  const [x, y] = CORNER;
  return [line(p(x - ARM, y), p(x + ARM, y)), line(p(x, y - ARM), p(x, y + ARM))];
};

/**
 * Solid body: the filled camera body with the bottom-right corner taken out around the plus, one badge
 * gap clear of its ink. The notch edge is the plus's offset (two round arm caps meeting in a soft V),
 * so outline and solid share a silhouette.
 */
function notchedBody(ctx: Ctx): Element {
  const { p, s, stroke, grid } = ctx;
  const R = grid.badge.gap + stroke; // centreline distance: gap + the plus's half stroke + the body's
  const [cx, cy] = p(...CORNER);
  const a = s(ARM);
  // The arm ends that face the body (left and bottom).
  const L: Vec = [cx - a, cy];
  const T: Vec = [cx, cy + a];
  const near = (q: Vec): boolean =>
    Math.min(
      Math.hypot(q[0] - Math.min(Math.max(q[0], cx - a), cx + a), q[1] - cy),
      Math.hypot(q[0] - cx, q[1] - Math.min(Math.max(q[1], cy - a), cy + a)),
    ) < R;
  const [sp] = elementGeometry(cameraBody(ctx), grid);
  const kept = G.removeIntervals(sp!, G.insideIntervals(sp!, near));
  const body = kept.reduce((x, y) => (G.subpathLength(y) > G.subpathLength(x) ? y : x));
  // Lower-left meeting point of the two caps (circles of radius R about the arm ends L and T).
  const h = Math.sqrt(R * R - (a * a) / 2);
  const corner: Vec = [cx - a / 2 - h * Math.SQRT1_2, cy + a / 2 + h * Math.SQRT1_2];
  const start = G.subpathStart(body);
  const end = G.subpathEnd(body);
  // Close the body from its end round the nearer arm end, then round the other, back to its start.
  const [c1, c2] = G.dist(end, L) < G.dist(end, T) ? [L, T] : [T, L];
  const f = G.fmt;
  const arc = (c: Vec, from: Vec, to: Vec): string => {
    const cross = (from[0] - c[0]) * (to[1] - c[1]) - (from[1] - c[1]) * (to[0] - c[0]);
    return `A${f(R)} ${f(R)} 0 0 ${cross > 0 ? 1 : 0} ${f(to[0])} ${f(to[1])}`;
  };
  return path(G.subpathToD(body) + arc(c1, end, corner) + arc(c2, corner, start) + 'Z', { fill: true });
}

/**
 * Camera-plus: the camera with a plus (circle-plus's mark, arms 2.75) on its top-right corner, in place of
 * the flash. Outline: the body is cut back around the plus with the badge gap (1.5). Solid: the filled
 * body is notched along the same line and the plus sits in the notch; the lens cuts out as on camera.
 */
export default defineIcon({
  id: 'camera-plus',
  tier: 'rich',
  tags: ['camera', 'add photo', 'new photo', 'capture', 'photography', 'plus'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const cam = cameraParts(ctx, { flash: false });
    const plus = plusLines(ctx);
    const body = ctx.solid ? [notchedBody(ctx)] : clearOf(ctx, cam.body.elements as Element[], plus);
    return { ...cam, body: part(body), plus: part(plus) };
  },
});
