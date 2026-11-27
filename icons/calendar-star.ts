import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { calMarkC, fitOnCalendar, markedCalendar } from './calendar-check.ts';
import { softStar } from './shield-star.ts';
import { STAR_R } from './star.ts';

/** shield-star's soft star on the date area's centre, at scale `f` of star.ts's radius 10.5. */
const calStarAt = (ctx: Ctx, f: number): Element[] => [softStar(ctx, calMarkC(ctx, false), STAR_R * f)];

/**
 * Calendar-star: calendar-check's page with shield-star's soft star in the date area, up to radius 5.25
 * (file-star's), fitted to the whole page (no header at any size: under it the star
 * shrank past reading); at 16 its points go sharp, as shield-star. A special day. No solid.
 */
export default defineIcon({
  id: 'calendar-star',
  tier: 'standard',
  tags: ['date', 'event', 'favourite', 'special', 'holiday', 'featured'],
  category: 'time',
  parts: (ctx) =>
    markedCalendar(ctx, calStarAt(ctx, fitOnCalendar(ctx, (g) => calStarAt(ctx, g), 0.5, 0.25, false)), calMarkC(ctx, false), false),
  motion: { recipes: [pop(['mark'], 'state', 'star')] },
});
