import { circle, defineIcon, dot, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The remote (UI units, centrelines): a tall slim squircle x 7.5–16.5 (ink 10.5 wide, about half its
 * height, so it stands slimmer than smartphone's 12.5), y 2.75–21.25, reach 4.5 (clamped to fit).
 */
export const REMOTE = { l: 7.5, r: 16.5, t: 2.75, b: 21.25, reach: 4.5 } as const;

/**
 * The button pad, per size, every button a stroke clear of the walls and of each other:
 * 24: a round d-pad ring (r 1.5) near the top and a 2×2 grid of button dots below it.
 * 20: the ring (r 0.9, the walls allow no more) over a column of two dots.
 * 16: the ring closes to a disc, over a column of two dots.
 */
function pad(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  if (k < 1.6) {
    return [
      circle(p(12, 7.75), s(1.5)),
      ...[13, 16.5].flatMap((y) => [dot(p(10.5, y)), dot(p(13.5, y))]),
    ];
  }
  if (k < 2) return [circle(p(12, 7.75), s(0.9)), dot(p(12, 12.5)), dot(p(12, 16.25))];
  return [circle(p(12, 7.5), s(0.75)), dot(p(12, 12.25)), dot(p(12, 16.75))];
}

/** Remote control: a slim upright body with a d-pad and buttons. No solid. */
export default defineIcon({
  id: 'remote-control',
  tier: 'standard',
  tags: ['remote', 'tv remote', 'controller', 'infrared', 'buttons', 'television'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b, reach } = REMOTE;
    return {
      body: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach))]),
      buttons: part(pad(ctx)),
    };
  },
});
