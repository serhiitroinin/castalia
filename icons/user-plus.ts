import { circle, defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { notched } from './clock.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';

/** True at 16px (stroke 2.25 in 24-unit space), where user.ts squares its shoulders. */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** Where user.ts's person goes: scaled by `f` about the canvas centre, then moved so that centre lands on `c`. */
export interface Place {
  readonly c: Vec;
  readonly f: number;
}

/** user.ts as drawn: centred, full size. */
export const CENTRED: Place = { c: [12, 12], f: 1 };

/**
 * The badged person: user.ts at 0.9, moved up-left so the corner badge takes the right shoulder's foot and the
 * head stays clear of it. Shared by every badged user-* icon, so the set swaps only the badge.
 */
export const BADGED: Place = { c: [10.75, 11.5], f: 0.9 };

/**
 * user.ts's shoulders (it exports none; copied), UI units: open rounded shoulders 14 wide, crown 14.75, feet
 * 20.75. At 16 the handles pull out, so the sides run vertical longer (user.ts's hinted curve).
 */
const SHOULDERS: Record<'big' | 'small', readonly [Vec, Vec, Vec, Vec, Vec, Vec]> = {
  big: [[5, 20.75], [5, 17.3], [8.1, 14.75], [12, 14.75], [19, 17.3], [19, 20.75]],
  small: [[5, 20.75], [5, 16.85], [7.8, 14.75], [12, 14.75], [19, 16.85], [19, 20.75]],
};
/** user.ts's head: centre (12, 7.5), radius 4.25. */
const HEAD = { c: [12, 7.5] as Vec, r: 4.25 };

/**
 * user.ts's person at `place`: head and open shoulders (closed under the feet with `closed`, for the solid).
 * `fill` marks both filled in the solid.
 */
export function figure(ctx: Ctx, place: Place = CENTRED, { fill = false, closed = false } = {}): Element[] {
  const { p, s } = ctx;
  const { c, f } = place;
  const at = ([x, y]: Vec): string =>
    p(c[0] + f * (x - 12), c[1] + f * (y - 12))
      .map((n) => +n.toFixed(4))
      .join(' ');
  const [a, b, d, e, g, h] = is16(ctx) ? SHOULDERS.small : SHOULDERS.big;
  const body = `M${at(a)}C${at(b)} ${at(d)} ${at(e)}S${at(g)} ${at(h)}${closed ? 'Z' : ''}`;
  const opts = fill ? { fill: true } : {};
  // A scaled head's diameter goes to whole half pixels, so the snapped head stays round (user.ts's own is kept).
  const u = ctx.stroke / s(1) / 1.5;
  const r = f === 1 ? HEAD.r : Math.round((f * HEAD.r) / (0.25 * u)) * 0.25 * u;
  // At 16 a shrunk head keeps user.ts's full gap of 3 over the crown, so the heavy strokes do not merge.
  const crown = c[1] + f * (e[1] - 12);
  const cy = Math.min(c[1] + f * (HEAD.c[1] - 12), is16(ctx) && f !== 1 ? crown - 3 - r : Infinity);
  return [circle(p(c[0] + f * (HEAD.c[0] - 12), cy), s(r), opts), path(body, opts)];
}

/** A person drawn at a place: user.ts's `figure`, or user-round's. */
export type FigureFn = (ctx: Ctx, place: Place, options?: { fill?: boolean; closed?: boolean }) => Element[];

/**
 * The person with a corner modifier (`glyph`, drawn bottom right), as mail-open's `badgedMail` and cloud's
 * `badgedCloud`: head and shoulders cut back wherever they come within the badge gap (a stroke at 16, where that
 * is wider) of the glyph's ink, stubs dropped. Solid: head and closed shoulders filled, the shoulders notched along
 * the same clearance line, the glyph drawn as lines in the notch. `draw` swaps the person (user-round's).
 * The anchor for every badged user-* icon.
 */
export function badgedUser(
  ctx: Ctx,
  glyph: readonly Element[],
  origin: Vec = MAIL_BADGE_C,
  place: Place = BADGED,
  draw: FigureFn = figure,
) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  const o = { origin: p(place.c[0], place.c[1]) };
  if (!ctx.solid) return { person: part(cutBack(ctx, draw(ctx, place), glyph, gap), o), badge };
  const [head, body] = draw(ctx, place, { fill: true, closed: true });
  return { person: part([head!, notched(ctx, body!, glyph, origin)], o), badge };
}

/**
 * User-plus: user's person (shrunk to 0.9, moved up-left) with the mail badge's plus (heart-plus's, arms 2.75) at
 * the corner, the right shoulder cut back around it with the badge gap. Add a person, invite. Solid: head and
 * shoulders filled, the shoulders notched along the same line. Motion: the plus pops on hover.
 */
export default defineIcon({
  id: 'user-plus',
  tier: 'standard',
  tags: ['person', 'add', 'invite', 'account', 'member', 'follow'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, mailBadgeGlyph(ctx, 'plus')),
  motion: { recipes: [pop(['badge'], 'hover', 'add')] },
});
