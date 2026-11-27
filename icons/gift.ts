import { defineIcon, line, part, path, polygon, polyline, roundedRect, transformPath, type Ctx, type Element, type ElementOptions, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { n } from './cloud.ts';

/** One bow loop at scale 1, left side (offsets from the knot, UI units): a teardrop thrown up and out, back to the knot. */
const LOOP: readonly Vec[] = [[-0.75, -4.5], [-5.75, -5.5], [-5.5, -2], [-5.4, -0.5], [-2.5, 0]];

/**
 * The bow shared by gift and gift-card: two teardrop loops thrown up and out from the knot `c` (UI units, the
 * knot sitting on the ribbon it ties), the left loop mirrored to the right, scaled by `f`. One path.
 */
export function giftBow({ s }: Ctx, c: Vec, f = 1, options: ElementOptions = {}): Element {
  const d = [-1, 1]
    .map((sx) => {
      const q = LOOP.map(([x, y]) => `${n(c[0] - sx * x * f)} ${n(c[1] + y * f)}`);
      return `M${n(c[0])} ${n(c[1])}C${q[0]} ${q[1]} ${q[2]}C${q[3]} ${q[4]} ${n(c[0])} ${n(c[1])}Z`;
    })
    .join('');
  return path(transformPath(d, { scale: s(1) }), options);
}

/** The box (UI units, centrelines): lid across the full width, body a step in from it, the ribbon down the middle. */
const LID = { l: 2.75, r: 21.25, t: 8.5, b: 13, reach: 1.2 } as const;
const BODY = { l: 4.25, r: 19.75, b: 21, reach: 2 } as const;

/**
 * Gift: a wrapped box. A lid overhanging the body, one ribbon down the middle and a two-loop bow (`giftBow`, shared
 * with gift-card) tied on the lid. Solid: lid and body filled and parted by a cut, the ribbon cut out, the bow
 * drawn. Hover: the lid and bow lift.
 */
export default defineIcon({
  id: 'gift',
  tier: 'rich',
  solid: true,
  tags: ['present', 'birthday', 'reward', 'surprise', 'gift box', 'celebration'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const fill = solid ? { fill: true } : {};
    const cut = solid ? { knock: true } : {};
    const body = solid
      ? polygon(
          [p(BODY.l, LID.b), p(BODY.r, LID.b), [...p(BODY.r, BODY.b), s(BODY.reach)], [...p(BODY.l, BODY.b), s(BODY.reach)]],
          fill,
        )
      : polyline([p(BODY.l, LID.b), [...p(BODY.l, BODY.b), s(BODY.reach)], [...p(BODY.r, BODY.b), s(BODY.reach)], p(BODY.r, LID.b)]);
    return {
      box: part([body, line(p(12, LID.b), p(12, BODY.b), cut), ...(solid ? [line(p(BODY.l, LID.b), p(BODY.r, LID.b), cut)] : [])], {
        origin: p(12, 17),
      }),
      lid: part(
        [
          roundedRect(...p(LID.l, LID.t), s(LID.r - LID.l), s(LID.b - LID.t), s(LID.reach), fill),
          line(p(12, LID.t), p(12, LID.b), cut),
          giftBow(ctx, [12, LID.t]),
        ],
        { origin: p(12, LID.t) },
      ),
    };
  },
  motion: { recipes: [nudge('lid', [0, -1], 'hover', 'open')] },
});
