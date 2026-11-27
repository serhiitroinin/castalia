import { defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * A songbird in profile, facing left (UI units): a pointed beak, a round head, the back sweeping down to a long
 * tail, and a full breast curving back underneath.
 */
const BODY =
  'M2.75 9L6 7.5C6.75 5.5 8 4.5 9.75 4.5C11.75 4.5 13 6 13.25 8C15.25 11.5 18 13.5 21.25 15.25L17.5 16.75C16 18.75 13.25 19.5 10.75 19.5C7.25 19.5 5.25 16.75 5.75 10.5Z';
/** The folded wing, one curve along the back. */
const WING = 'M9.75 11.5C12.5 12 15 13.75 16.75 15.75';

/** Bird: a songbird in profile, beak, round head, folded wing and a long tail; a dot eye. No solid. */
export default defineIcon({
  id: 'bird',
  tier: 'rich',
  tags: ['songbird', 'animal', 'sparrow', 'wildlife', 'tweet', 'avian'],
  category: 'nature',
  parts: ({ p, s }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    return {
      body: part([path(T(BODY)), dot(p(9.25, 7.75))]),
      wing: part([path(T(WING))], { origin: p(9.75, 11.5) }),
    };
  },
});
