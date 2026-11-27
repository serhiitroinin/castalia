import { circle, defineIcon, part, polyline } from '@castalia/dsl';
import { clearOf } from './camera.ts';

/**
 * Task (UI units, centrelines): a ring (r 9) whose check breaks out through its upper right, the task
 * ticked off and leaving the box: check.ts's heel (reach 1.5) low in the ring, the long arm running past
 * the rim to (19.75, 4.75). The ring is cut back a stroke of ink either side of the arm with camera's
 * `clearOf`, so the two never touch. No solid.
 */
export default defineIcon({
  id: 'task',
  tier: 'standard',
  tags: ['task', 'done', 'complete', 'todo', 'check', 'finished'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const check = polyline([p(7, 11.75), [...p(10.5, 15.25), s(1.5)], p(19.75, 4.75)]);
    return {
      ring: part(clearOf(ctx, [circle(p(12, 12), s(9))], [check], stroke)),
      check: part([check]),
    };
  },
});
