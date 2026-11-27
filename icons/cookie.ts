import { defineIcon, dot, part, path, type Vec } from '@castalia/dsl';

/** The cookie (UI units, centrelines): a round r 9.25 with a round bite (r 4.5) taken out of its upper right. */
const C: Vec = [12, 12];
const R = 9.25;
const BITE: Vec = [20, 4.5];
const BR = 4.5;
const CHIPS: readonly Vec[] = [[8, 10], [14.25, 13.5], [10, 15.75]];

/** The two points where the bite's circle crosses the cookie's rim, first going clockwise from 12 o'clock. */
function biteEnds(): [Vec, Vec] {
  const [dx, dy] = [BITE[0] - C[0], BITE[1] - C[1]];
  const d = Math.hypot(dx, dy);
  const a = (R * R - BR * BR + d * d) / (2 * d);
  const h = Math.sqrt(R * R - a * a);
  const [mx, my] = [C[0] + (a * dx) / d, C[1] + (a * dy) / d];
  const p1: Vec = [mx + (h * dy) / d, my - (h * dx) / d];
  const p2: Vec = [mx - (h * dy) / d, my + (h * dx) / d];
  // Clockwise from 12 o'clock on screen: the point with the smaller angle comes first.
  const ang = (q: Vec): number => (Math.atan2(q[0] - C[0], -(q[1] - C[1])) + 2 * Math.PI) % (2 * Math.PI);
  return ang(p1) < ang(p2) ? [p1, p2] : [p2, p1];
}

/**
 * Cookie: a round biscuit with a bite out of the upper right and three chips. Solid: filled, chips cut out.
 */
export default defineIcon({
  id: 'cookie',
  tier: 'rich',
  tags: ['biscuit', 'snack', 'sweet', 'bakery', 'consent', 'privacy', 'tracking'],
  category: 'food',
  solid: true,
  parts: ({ p, s }) => {
    const [e1, e2] = biteEnds();
    const [a, b] = [p(...e1), p(...e2)];
    const r = s(R);
    const br = s(BR);
    // Rim clockwise from the bite's far end round to its near end (the long way), then the bite back, bowing in.
    const d = `M${b[0]} ${b[1]}A${r} ${r} 0 1 1 ${a[0]} ${a[1]}A${br} ${br} 0 0 0 ${b[0]} ${b[1]}Z`;
    return {
      cookie: part([path(d, { fill: true }), ...CHIPS.map((c) => dot(p(...c), undefined, { knock: true }))], {
        origin: p(...C),
      }),
    };
  },
});
