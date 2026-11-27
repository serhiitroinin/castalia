import { defineIcon, part, polygon, polyline } from '@castalia/dsl';

/**
 * A landscape window (3–21 across, strip edge to 20 down) with two tabs standing on its top edge. The active tab
 * sits in from the left corner, tallest and open into the page; the next tab stands apart after a full gap, lower
 * and closed off by the window's edge. Two separate square-topped tabs with the window's own corners showing either
 * side read as a browser tab strip, not one slanted folder lip. 16 and 20 have their own spacing so the gap
 * between the tabs stays a full stroke.
 */
type Tab = readonly [number, number, number];
const stripFor = (stroke: number): { edge: number; active: Tab; next: Tab } =>
  stroke > 2
    ? { edge: 9.5, active: [4.5, 10, 3.25], next: [14.5, 20, 5] }
    : stroke > 1.6
      ? { edge: 9, active: [5.5, 11.5, 3.5], next: [15.5, 20, 5] }
      : { edge: 9, active: [5.5, 11.5, 3.5], next: [14.5, 20, 5] };

/** Tabs: a window with its active tab raised and open, and a second, lower tab beside it. No solid. */
export default defineIcon({
  id: 'tabs',
  tier: 'standard',
  tags: ['tab', 'browser', 'window', 'tabbed', 'panel', 'switch'],
  category: 'navigation',
  parts: ({ p, s, stroke }) => {
    const { edge, active, next } = stripFor(stroke / s(1));
    const [al, ar, at] = active;
    const [nl, nr, nt] = next;
    return {
      window: part([
        polygon([
          [...p(3, edge), s(2)],
          [...p(al, edge), 0],
          [...p(al, at), s(1.5)],
          [...p(ar, at), s(1.5)],
          [...p(ar, edge), 0],
          [...p(21, edge), s(2)],
          [...p(21, 20), s(4.5)],
          [...p(3, 20), s(4.5)],
        ]),
      ]),
      tab: part([polyline([p(nl, edge), [...p(nl, nt), s(1.5)], [...p(nr, nt), s(1.5)], p(nr, edge)])]),
    };
  },
});
