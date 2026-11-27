import { defineIcon, line, part } from '@castalia/dsl';
import { dividerAt, panel, PANEL_FRAME } from './panel-left.ts';

/** Title bar depth as a share of the frame: 4.5 of 15, a stroke of air above and below the bar at 16. */
const BAR_SHARE = 0.3;

/** The app's menu cell: a short rule across the bar, 4.5 in from the left wall (2k air at 16). */
const MENU_X = 7.5;

/**
 * App-window: panel-left's landscape frame with a title bar across the top (panel family, share 0.3) and the bar's
 * left end closed off by a short rule into the app's menu cell, where browser has its three dots. Solid: the bar
 * fills (panel's solid, body cut back out) and the rule is cut through it.
 */
export default defineIcon({
  id: 'app-window',
  tier: 'standard',
  tags: ['window', 'application', 'app', 'program', 'desktop', 'interface'],
  category: 'layout',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const bar = dividerAt('top', BAR_SHARE);
    return {
      ...panel(ctx, 'top', 'none', { share: BAR_SHARE }),
      menu: part([line(p(MENU_X, PANEL_FRAME.y0), p(MENU_X, bar), { knock: true })]),
    };
  },
});
