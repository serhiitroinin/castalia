import { circle, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * User-standing: a whole person standing, arms out. Head r 2.25 at (12, 4.25); arms a shallow soft V from the
 * hands at 9 to the shoulder point (12, 10); a straight trunk down to the hips at 14, where the legs part in
 * a soft inverted V to feet at 8.25 and 15.75 on 21. Accessibility, a person in full. No solid.
 */
export default defineIcon({
  id: 'user-standing',
  tier: 'standard',
  tags: ['person', 'human', 'figure', 'body', 'accessibility', 'standing'],
  category: 'people',
  parts: ({ p, s }) => ({
    head: part([circle(p(12, 4.25), s(2.25))], { origin: p(12, 4.25) }),
    body: part([
      polyline([p(5.5, 9), [...p(12, 10), s(3.5)], p(18.5, 9)]),
      line(p(12, 10), p(12, 14)),
      polyline([p(8.25, 21), [...p(12, 14), s(1.5)], p(15.75, 21)]),
    ]),
  }),
});
