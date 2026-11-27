import { arc, defineIcon, dot, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space is 2.25 at 16px. */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The interface (UI units, centrelines), left to right across the live area:
 * - Two systems: squircle blocks `w` × `h` about y 12 (corners reach `corner`), the left from x 2.75, the right
 *   ending at x 21.25.
 * - The joint, UML's ball and socket: a ball (a dot of radius `ball`) on a stem from the left block, and a
 *   socket (an arc of radius `cup` about the ball's centre, `span`° either side of east) on a stem
 *   from the right block. The cup clears the ball by a stroke at every size, so it is wider at 16.
 */
const API = {
  w: 5,
  h: 7,
  corner: 2,
  ball: 1.75,
  16: { bx: 10, cup: 5.25, span: 80 },
  24: { bx: 10.25, cup: 4.5, span: 80 },
} as const;

/**
 * Api: two systems joined by an interface, drawn as UML's ball-and-socket joint (provided meets required)
 * between two blocks. Chosen over a plug (plug.ts owns it) and over braces (braces, code); the joint says
 * "where two systems meet" without either. No solid.
 */
export default defineIcon({
  id: 'api',
  tier: 'standard',
  tags: ['interface', 'endpoint', 'integration', 'connect', 'developer', 'sdk'],
  category: 'dev',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { w, h, corner, ball } = API;
    const { bx, cup, span } = is16(ctx) ? API[16] : API[24];
    const [l, rr] = [2.75, 21.25];
    const t = 12 - h / 2;
    const apex = bx + cup;
    return {
      left: part([roundedRect(...p(l, t), s(w), s(h), s(corner)), line(p(l + w, 12), p(bx - ball, 12)), dot(p(bx, 12), s(ball))]),
      right: part([
        arc(p(bx, 12), s(cup), -span, span),
        line(p(apex, 12), p(rr - w, 12)),
        roundedRect(...p(rr - w, t), s(w), s(h), s(corner)),
      ]),
    };
  },
});
