import { defineIcon, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { TWO, twoWheels, twoY } from './bicycle.ts';

/**
 * The kick scooter (UI units, centrelines), facing right: the deck along the hub line from the rear hub to `deck`,
 * kinking up into the steering column, which runs from the front hub up to `top` at `col`, under a T-bar `bar` wide.
 */
export const SCOOTER = { deck: 13, neck: 11.5, col: 15.25, top: 3, bar: 2.5 } as const;

/** The scooter's deck, column and T-bar (shared by scooter-electric). */
export function scooterFrame(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const y = twoY(ctx);
  const { deck, neck, col, top, bar } = SCOOTER;
  // The point on the column at the neck's height.
  const nx = TWO.front + ((col - TWO.front) * (y - neck)) / (y - top);
  return [
    polyline([p(TWO.rear, y), [...p(deck, y), s(1.5)], p(nx, neck)]),
    line(p(TWO.front, y), p(col, top)),
    line(p(col - bar, top), p(col + bar, top)),
  ];
}

/**
 * Scooter: a kick scooter side on, facing right: a low deck from the rear hub kinking up into a tall raked column
 * with a T-bar, the two-wheeler family's wheels. No seat and no body: apart from moped. No solid.
 */
export default defineIcon({
  id: 'scooter',
  tier: 'standard',
  tags: ['kick scooter', 'push scooter', 'ride', 'urban', 'commute', 'micromobility'],
  category: 'transport',
  parts: (ctx) => ({ frame: part(scooterFrame(ctx)), wheels: part(twoWheels(ctx)) }),
});
