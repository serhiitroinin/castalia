import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The banana (UI units, centrelines): a crescent hanging from a cut stem end at the top right, its outer edge
 * swinging round the lower right to a blunt tip at the lower left, the inner edge curving back up close inside it.
 */
const BODY =
  'M18 4.5C21.25 9.5 20.25 16.5 15 19.75C11.25 22 6.5 21.5 3.25 18.75' +
  'C2.75 18 3.25 17 4.25 16.75C8 16.5 10.75 15 12.75 12.25C14.5 9.75 15.25 7.5 15.25 4.5Z';

/**
 * Banana: one fruit as a crescent from the top right to a blunt tip at the lower left, with a short stem
 * standing up from its cut end. No solid.
 */
export default defineIcon({
  id: 'banana',
  tier: 'standard',
  tags: ['fruit', 'food', 'tropical', 'healthy', 'snack', 'potassium'],
  category: 'food',
  parts: ({ p, s }) => ({
    banana: part([path(transformPath(BODY, { scale: s(1) })), line(p(16.5, 4.5), p(16.75, 2.75))], { origin: p(12, 12) }),
  }),
});
