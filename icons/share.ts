import { defineIcon, line, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { is16 } from './wifi.ts';

/**
 * The tray (UI units, centrelines): a portrait-leaning box x 4.5–19.5, y 10.5–21.25, its floor corners
 * the container reach (4.5), its top shoulders a joint (2, held to 45% of the short return). The top is
 * open between x 8.5 and 15.5: unlike box-arrow-up, whose walls stop short with no top at all, the
 * shoulders turn in, which is what makes this the share sheet and not export.
 */
export const TRAY = { l: 4.5, r: 19.5, t: 10.5, b: 21.25, gap: [8.5, 15.5] as const, foot: 4.5, shoulder: 2 } as const;
/** The arrow (arrow-up's, via `arrowBetween`): tail inside the tray at 15.5, tip at 2.5 out of the top. */
export const SHARE_ARROW = { tail: 15.5, tip: 2.5 } as const;

function trayCorners({ p, s }: Ctx) {
  const { l, r, t, b, foot, shoulder } = TRAY;
  return [
    [...p(l, t), s(shoulder)],
    [...p(l, b), s(foot)],
    [...p(r, b), s(foot)],
    [...p(r, t), s(shoulder)],
  ] as const;
}

/**
 * Share: an arrow rising out of a tray whose top shoulders turn in (the share-sheet mark). The head is
 * arrow-up's 4.5 cut to 4 so its wings keep a stroke clear of the shoulders (3.5 at 16).
 * Solid: the tray closes and fills; the arrow is drawn over it with a heavy (2×) knock along the shaft
 * inside, as the off slash is on camera-off, so it reads as rising out of the box.
 */
export default defineIcon({
  id: 'share',
  tier: 'standard',
  tags: ['export', 'send', 'share sheet', 'ios', 'out', 'tray'],
  category: 'communication',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const { t, gap } = TRAY;
    const { tail, tip } = SHARE_ARROW;
    const corners = trayCorners(ctx);
    const arrow = arrowBetween(ctx, [12, tail], [12, tip], is16(ctx) ? 3.5 : 4);
    if (ctx.solid) {
      return {
        tray: part([polygon([...corners], { fill: true })]),
        arrow: part([...arrow, line(p(12, t), p(12, tail), { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      tray: part([polyline([p(gap[0], t), ...corners, p(gap[1], t)])]),
      arrow: part(arrow),
    };
  },
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
