import { circle, defineIcon, elementGeometry, geometry as G, part, polyline, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { insideOf, RIDGE, SUN, sun, trim } from './image.ts';

/** Two 14 × 14 frames (reach 4.5), the front one 4.5 down and right of the back: two strokes at 16. */
const SIZE = 14;
const REACH = 4.5;
const BACK = { x: 2.75, y: 2.75 } as const;
const FRONT = { x: 7.25, y: 7.25 } as const;

/** image's 18 frame (3–21) mapped onto the front frame, so the picture keeps image's proportions. */
const K = SIZE / 18;
const map = (x: number, y: number): [number, number] => [FRONT.x + (x - 3) * K, FRONT.y + (y - 3) * K];

/** image's sun, held to its 20px ring (r 1.5) at 24 too, since the front picture is smaller. */
function smallSun(ctx: Ctx, c: Vec) {
  const { p, s, stroke, solid, hw } = ctx;
  if (stroke / s(1) > 1.6) return sun(ctx, c);
  return solid ? circle(p(...c), s(1.5) + hw, { hole: true }) : circle(p(...c), s(1.5));
}

/**
 * Images: a stack of two pictures. The front one is image at 14/18 (frame, ridge, sun, the sun ring
 * held to r 1.5); the back frame shows
 * only its top-left L, its far corners curling in and stopping a stroke of ink short of the front, as copy's
 * back sheet. Solid: the front frame fills with the ridge and sun cut out; the back L stays a line.
 */
export default defineIcon({
  id: 'images',
  tier: 'standard',
  tags: ['photos', 'gallery', 'album', 'pictures', 'library', 'collection'],
  category: 'media',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, stroke, grid } = ctx;
    const front = roundedRect(...p(FRONT.x, FRONT.y), s(SIZE), s(SIZE), s(REACH), { fill: true });
    const frontSp = elementGeometry(front, grid)[0]!;
    const inFront = insideOf(frontSp);
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    const hidden = (q: Vec): boolean => inFront(q) || G.nearestOnSubpath(frontSp, q).distance < clear;
    const back = trim(ctx, roundedRect(...p(BACK.x, BACK.y), s(SIZE), s(SIZE), s(REACH)), hidden);
    const ridgeRaw = polyline(RIDGE.map(([x, y, r]) => (r ? ([...p(...map(x, y)), s(r)] as const) : p(...map(x, y)))));
    const ridge = trim(ctx, ridgeRaw, (q) => !inFront(q), { knock: true });
    return {
      back: part(back),
      frame: part([front]),
      ridge: part(ridge),
      sun: part([smallSun(ctx, map(...SUN.c))]),
    };
  },
});
