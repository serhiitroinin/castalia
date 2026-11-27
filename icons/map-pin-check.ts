import { circle, defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { n } from './cloud.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';

/**
 * The map pin (UI units, centrelines): a round head of radius `R` about `c`, its sides leaving the head's widest
 * point straight down and drawing in to a soft point at `tipY`, so the pin is a teardrop hung from a circle rather
 * than a cone stuck to one. `hole` is the round window in the head.
 */
export const PIN = { c: [12, 9.75] as Vec, R: 7, tipY: 21.25, hole: 2.5 } as const;

/** Where the pin goes: drawn about `PIN.c`, scaled by `f` and moved so `PIN.c` lands on `c`. */
export interface PinPlace {
  readonly c: Vec;
  readonly f: number;
}
export const PIN_HOME: PinPlace = { c: PIN.c, f: 1 };
/** The badged pin (map-pin-check, map-pin-off's neighbours): 0.95, a unit left so the badge takes the tip's right. */
export const PIN_BADGED: PinPlace = { c: [11, 9.5], f: 0.95 };

/** The pin's outline as path data in UI units. */
export function pinD({ c, f }: PinPlace = PIN_HOME): string {
  const R = PIN.R * f;
  const [x, y] = c;
  const tip = y + (PIN.tipY - PIN.c[1]) * f;
  const h = tip - y;
  // Sides: vertical at the head's widest point, easing in to the tip along a cubic (handles 0.45 / 0.35 of the drop).
  const side = (sx: number): string => `${n(x + sx * R)} ${n(y + 0.45 * h)} ${n(x + sx * 0.35 * R)} ${n(tip - 0.12 * h)}`;
  return [
    `M${n(x)} ${n(tip)}`,
    `C${side(-1).split(' ').slice(2).join(' ')} ${n(x - R)} ${n(y + 0.45 * h)} ${n(x - R)} ${n(y)}`,
    `A${n(R)} ${n(R)} 0 0 1 ${n(x + R)} ${n(y)}`,
    `C${n(x + R)} ${n(y + 0.45 * h)} ${n(x + 0.35 * R)} ${n(tip - 0.12 * h)} ${n(x)} ${n(tip)}`,
    'Z',
  ].join('');
}

/** The pin: outline (`fill` in solid) and its round window (a hole in solid). */
export function pinElements(ctx: Ctx, place: PinPlace = PIN_HOME, { fill = false } = {}): Element[] {
  const { p, s } = ctx;
  return [
    path(transformPath(pinD(place), { scale: s(1) }), fill ? { fill: true } : {}),
    circle(p(...place.c), s(PIN.hole * place.f), fill ? { hole: true } : {}),
  ];
}

/**
 * Map-pin-check: the map pin (head, round window, soft point; drawn here and shared with map-pin-off) at 0.95,
 * a unit left, with mail-open's corner check; the pin's lower right is cut back around it with the badge gap
 * (mail-open's `cutBack`). No solid. Motion: the check pops in.
 */
export default defineIcon({
  id: 'map-pin-check',
  tier: 'standard',
  tags: ['map pin', 'place', 'checked in', 'arrived', 'confirmed', 'destination'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = mailBadgeGlyph(ctx, 'check');
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      pin: part(cutBack(ctx, pinElements(ctx, PIN_BADGED), glyph, gap), { origin: p(...PIN_BADGED.c) }),
      badge: part(glyph, { origin: p(...MAIL_BADGE_C) }),
    };
  },
  motion: { recipes: [pop(['badge'], 'state', 'check')] },
});
