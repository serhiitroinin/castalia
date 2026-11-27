import { arc, defineIcon, dot, part, type Ctx } from '@castalia/dsl';
import { is16 } from './wifi.ts';

/**
 * The feed mark (UI units, centrelines): two quarter arcs about the live area's bottom-left corner
 * (4.25, 19.75), each running from straight up round to straight right, r 8 and 15.5 (the outer one spans
 * the live area). A disc r 2 sits in the corner, nudged in along the diagonal so it reads as the source.
 * 16: the disc drops to 1.75 so its gap to the inner arc stays over a stroke.
 */
export const RSS = { c: [4.25, 19.75] as const, radii: [8, 15.5] as const, disc: [5.75, 18.25] as const } as const;

/** Rss: a corner disc and two quarter arcs fanning up and right. No solid. */
export default defineIcon({
  id: 'rss',
  tier: 'standard',
  tags: ['feed', 'subscribe', 'news', 'blog', 'syndication', 'updates'],
  category: 'communication',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const c = p(...RSS.c);
    return {
      source: part([dot(p(...RSS.disc), s(is16(ctx) ? 1.75 : 2))]),
      waves: part(RSS.radii.map((r) => arc(c, s(r), 270, 360)), { origin: c }),
    };
  },
});
