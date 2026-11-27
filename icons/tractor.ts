import { circle, defineIcon, dot, line, part, polyline } from '@castalia/dsl';
import { SIDE, wheelR } from './car.ts';
import { strokeK } from './home.ts';

/**
 * The tractor (UI units, centrelines), facing right: a big rear wheel (`big` about (`rear`, its foot on car's wheel
 * line)), car's small wheel in front at `front` on the floor line, an open cab (roof `roof`, rear post at `post`,
 * front post at `cabR`) over the rear wheel, a bonnet at `hood` running to the nose, and an exhaust stack at `stack`.
 */
export const TRACTOR = { rear: 6.5, big: 4.25, front: 18.25, roof: 3.75, post: 3.75, cabR: 12, hood: 9.5, stack: 16.5, stackTop: 5.5 } as const;

/**
 * Tractor: side on, facing right: a big rear wheel under an open cab, car's small front wheel under a long bonnet,
 * an exhaust stack. The rear post comes down onto the big wheel; the floor runs from the front wheel back into it.
 * From 20 the big wheel shows its hub. No solid.
 */
export default defineIcon({
  id: 'tractor',
  tier: 'rich',
  tags: ['farm', 'agriculture', 'farming', 'vehicle', 'field', 'machinery'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { r, b } = SIDE;
    const R = wheelR(ctx);
    const { rear, front, roof, post, cabR, hood, stack, stackTop } = TRACTOR;
    const big = k > 2 ? 4 : TRACTOR.big;
    // The big wheel's foot sits on the small wheel's foot.
    const cy = b + R - big;
    const onBig = (y: number): number => rear + Math.sqrt(big * big - (y - cy) * (y - cy));
    const postFoot = cy - Math.sqrt(big * big - (post - rear) * (post - rear));
    return {
      body: part([
        polyline([
          p(post, postFoot),
          [...p(post, roof), s(1.5)],
          [...p(cabR, roof), s(1.5)],
          [...p(cabR, hood), s(1.2)],
          [...p(r, hood), s(2)],
          [...p(r, b), s(1.2)],
          p(front + R, b),
        ]),
        line(p(front - R, b), p(onBig(b), b)),
        line(p(stack, hood), p(stack, stackTop)),
      ]),
      wheels: part([
        circle(p(rear, cy), s(big)),
        dot(p(rear, cy), undefined, { min: 20 }),
        circle(p(front, b), s(R)),
      ]),
    };
  },
});
