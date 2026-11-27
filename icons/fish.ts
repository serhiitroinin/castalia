import { defineIcon, dot, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The fish (UI units, centrelines), facing right: a plump body from the tail joint at (7.25, 12) swelling to its
 * deepest a little behind the middle and rounding off at the nose (21.25, 12); a forked tail fanning back from the
 * joint to the left edge. Facing right keeps the eye clear of the `off` slash on fish-off.
 */
const BODY =
  'M7.25 12C8.75 8.5 11 6.25 14.25 6.25C18.25 6.25 20.75 9 21.25 12C20.75 15 18.25 17.75 14.25 17.75C11 17.75 8.75 15.5 7.25 12Z';
/** The tail: a fan back from the joint, its rear edge bowing in. */
const TAIL = 'M7.25 12L3.5 7.25C2.75 6.5 2.25 7 2.5 8C3 10.5 3 13.5 2.5 16C2.25 17 2.75 17.5 3.5 16.75Z';
const EYE = [17, 10.75] as const;
/** The gill: a shallow arc behind the eye, 24px only (it needs 3 clear of the back and belly). */
const GILL = 'M13.25 9.75C14.25 11 14.25 13 13.25 14.25';

/** Fish's elements: body, tail, eye and (24px, `withGill`) the gill. Shared by fish-off. */
export function fishElements(ctx: Ctx, withGill = true): Element[] {
  const { p, s } = ctx;
  const T = (d: string): string => transformPath(d, { scale: s(1) });
  return [
    path(T(BODY)),
    path(T(TAIL)),
    dot(p(...EYE)),
    ...(withGill ? [path(T(GILL), { min: 24 })] : []),
  ];
}

/** Fish: side on, facing right, a plump body with a forked tail, an eye and, from 24px, a gill. No solid. */
export default defineIcon({
  id: 'fish',
  tier: 'rich',
  tags: ['seafood', 'sea', 'ocean', 'aquarium', 'fishing', 'pet'],
  category: 'food',
  parts: (ctx) => ({ fish: part(fishElements(ctx), { origin: ctx.p(12, 12) }) }),
});
