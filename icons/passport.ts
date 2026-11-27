import { circle, defineIcon, line, part, path, roundedRect, type Ctx } from '@castalia/dsl';
import { ellipseD } from './cube.ts';
import { GLOBE } from './globe.ts';

/**
 * The booklet (UI units, centrelines): id-card's portrait keyline (16 × 20), its spine side (left) tighter (2)
 * than the open edge (4.5), so it reads as a bound book rather than a card.
 */
const BOOK = { l: 4.75, r: 19.25, t: 2.75, b: 21.25 } as const;

/**
 * Emblem centre and radius, and the spine line, per stroke `k`. From 20 a stitched spine runs down the left a
 * stroke inside the bound edge and the emblem centres on the cover right of it; at 16 there is no room for the
 * spine, so the emblem centres on the whole cover.
 */
const SPEC = (k: number): { cx: number; cy: number; R: number; spine?: number } =>
  k > 2 ? { cx: 12, cy: 12, R: 3.5 } : { cx: 13.875, cy: 12, R: 3.5, spine: 8.5 };

/**
 * Passport: a portrait booklet, its bound (left) side tighter than the open edge, with globe's emblem centred
 * on the cover (ring, equator from 20, globe's meridian ellipse from 24) and, from 20, the spine line. Not
 * id-card (a card with a slot and a person). No solid.
 */
export default defineIcon({
  id: 'passport',
  tier: 'standard',
  tags: ['travel document', 'visa', 'citizenship', 'identity', 'border', 'booklet'],
  category: 'maps',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const { l, r, t, b } = BOOK;
    const { cx, cy, R, spine } = SPEC(stroke / s(1));
    return {
      book: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), [s(2), s(4.5), s(4.5), s(2)]),
        ...(spine === undefined ? [] : [line(p(spine, t), p(spine, b))]),
      ]),
      emblem: part(
        [
          circle(p(cx, cy), s(R)),
          line(p(cx - R, cy), p(cx + R, cy), { min: 20 }),
          path(ellipseD(ctx, cx, cy, GLOBE.meridian * R, R), { min: 24 }),
        ],
        { origin: p(cx, cy) },
      ),
    };
  },
});
