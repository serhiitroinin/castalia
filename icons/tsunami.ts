import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The breaking wave (UI units): a face rising from the sea at the left to a crest at the top, the lip curling
 * over to the right and down into a spiral, the curl's tail ending inside it.
 */
const WAVE =
  'M3 17.5C6.6 17.5 8.4 15 9 11.5C9.7 7 12.4 3.5 16 3.5C19 3.5 21 5.6 21 8.25C21 10.6 19.3 12.25 17.25 12.25C15.6 12.25 14.5 11.1 14.5 9.6C14.5 8.4 15.4 7.5 16.6 7.5';
/** The swell under it: a long low wave from edge to edge. */
const SEA = 'M3 21.25C5.25 21.25 6.25 19.75 8.25 19.75S11 21.25 12.75 21.25 15.5 19.75 17.5 19.75 19.75 21.25 21 21.25';

/**
 * Tsunami: a towering wave breaking, its lip curling right into a spiral over a swell running edge to edge.
 * Flood, high water, disaster warning. No solid.
 */
export default defineIcon({
  id: 'tsunami',
  tier: 'standard',
  tags: ['wave', 'flood', 'disaster', 'ocean', 'surge', 'hazard'],
  category: 'weather',
  parts: ({ s }) => ({
    wave: part([path(transformPath(WAVE, { scale: s(1) }))]),
    sea: part([path(transformPath(SEA, { scale: s(1) }))]),
  }),
});
