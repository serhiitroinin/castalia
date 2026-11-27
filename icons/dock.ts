import { defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { PANEL_FRAME } from './panel-left.ts';

/** The dock: a short shelf 9 wide, centred, 4.5 above the frame's bottom (a stroke of air at 16). */
const DOCK = { x0: 7.5, x1: 16.5, y: 15 } as const;

/**
 * Dock: panel-left's landscape screen with a short shelf floating above its bottom edge, the app bar of a desktop.
 * The shelf stays clear of the walls so it reads as a bar on the screen, not a bottom panel. No solid.
 */
export default defineIcon({
  id: 'dock',
  tier: 'standard',
  tags: ['dock', 'desktop', 'taskbar', 'apps', 'launcher', 'bottom'],
  category: 'layout',
  parts: ({ p, s, r }) => {
    const { x0, y0, x1, y1 } = PANEL_FRAME;
    return {
      screen: part([roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), r.outer)]),
      dock: part([line(p(DOCK.x0, DOCK.y), p(DOCK.x1, DOCK.y))], { origin: p(12, DOCK.y) }),
    };
  },
});
