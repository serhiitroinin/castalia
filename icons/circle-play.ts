import { circle, defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { PLAY } from './step-forward.ts';

/** Squircle reach at the small play triangle's corners: step-forward's 2, stepped down for the smaller mark. */
const TIP_REACH = 2;

/**
 * The media-in-a-ring drawing: circle-plus's ring (ink on the circle keyline) holding a centred control
 * mark. Solid: filled disc, the mark cut out at stroke width. Shared by circle-play, circle-pause, circle-stop.
 */
export function ringMedia({ p, s, hw }: Ctx, mark: readonly Element[]) {
  return {
    ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
    mark: part(mark.map((el) => ({ ...el, options: { ...el.options, knock: true } }))),
  };
}

/**
 * step-forward's soft play triangle scaled into the ring: 0.6 at 20 and up (6.6 × 8.4), 0.55 at 16 so the
 * tip clears the ring by a stroke. Placed with its centroid 0.35 right of centre (the tip carries little ink).
 */
export function ringPlay(ctx: Ctx) {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1) > 2 ? 0.58 : 0.68;
  const along = PLAY.along * k;
  const half = (PLAY.across * k) / 2;
  const base = 12.5 - along / 3;
  return polygon([
    [...p(base, 12 - half), s(TIP_REACH)],
    [...p(base + along, 12), s(TIP_REACH)],
    [...p(base, 12 + half), s(TIP_REACH)],
  ]);
}

/** Ring holding the soft play triangle. Solid: filled disc, triangle cut out. */
export default defineIcon({
  id: 'circle-play',
  tier: 'lean',
  tags: ['play', 'start', 'resume', 'video', 'media', 'player'],
  category: 'media',
  solid: true,
  parts: (ctx) => ringMedia(ctx, [ringPlay(ctx)]),
});
