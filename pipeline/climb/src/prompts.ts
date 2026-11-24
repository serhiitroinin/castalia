import { SIZES } from './config.js';

const anchors = `Score anchors (0–10, decimals allowed): 10 flawless, best-in-class · 9 excellent, nothing you would change · 8 shippable, only nits · 7 one visible flaw · 6 several flaws · 4 broken or wrong reading · 2 unusable.`;

const feedbackRules = `Feedback items must be concrete and actionable: name the part, say what is wrong and where (size, theme), and give a construction fix (move a point, shorten a stroke, change a radius, drop or merge an element, widen a gap). No praise items, no vague taste ("make it nicer"). At most 8 items per icon; most important first.`;

const output = (level: 'l2' | 'l3'): string => `## Output

Write **one JSON file** to the path you were given (nothing else in it, no Markdown fences). It must validate against \`schema.json\` in this folder. \`"level": "${level}"\` is required. Do not read or write any file outside this folder except that output path.`;

export interface L2PromptInput {
  readonly sheets: readonly { file: string; icons: readonly string[] }[];
  /** Icon id → named parts. */
  readonly parts: Readonly<Record<string, readonly string[]>>;
}

export function l2Prompt(x: L2PromptInput): string {
  const sheetList = x.sheets.map((s) => `- \`${s.file}\`: ${s.icons.join(', ')}`).join('\n');
  const partList = Object.entries(x.parts)
    .map(([id, ps]) => `- **${id}**: ${ps.map((p) => `\`${p}\``).join(', ')}`)
    .join('\n');
  return `# Icon review — fast judge

You are reviewing candidate icons for a UI icon library. Be a demanding senior icon designer.

## What you are looking at

Contact sheets (PNG) in this folder:

${sheetList}

Each row is one **candidate** icon (row label = the concept it must depict). The first column is the candidate. The next columns are **golden neighbours**: already-approved icons from the same library that the candidate must match in style. Every cell shows the icon at ${SIZES.join(', ')} px, rasterised 1:1, on a light band and on a dark band. Judge the 16 px renders at their real size — that is what users see.

## Rubric — score every candidate 0–10 in each category

- \`legibility16\` — **16 px legibility**: reads instantly as its concept at 16 px, light and dark; no strokes merging, no mush, no detail lost to anti-aliasing.
- \`craft\` — geometric precision: consistent stroke, clean joins and terminals, sensible radii, balanced optical weight, optically centred, deliberate negative space.
- \`consistency\` — **golden-set consistency**: matches the golden neighbours in stroke weight, corner radii, density, proportions, level of detail and metaphor style, and in the same corner character (a crisp chamfered top-right, tight small radii on the other corners, squared stroke ends where the neighbours have them). It should look drawn by the same hand.
- \`signature\` — **signature adherence**. The library's signature rule ("chamfer"):
  - Every *container* (the outer body: a rectangle, card, bubble, house body, document, bin…) has **one chamfered corner, at the top-right**: a straight 45° cut meeting its sides at mitred points. The cut is sized to land on whole pixels at 16 px: legs of 4.5 on the 24-unit grid (3 px at 16 px), or 3 or 1.5 where an edge is short or another stroke meets the side near the corner; where even that does not fit, the corner is simply sharp.
  - The **other corners are tight**: small, even radii (1.5 on the 24-unit grid), so the cut reads as the one deliberate feature. No corner is enlarged or softened.
  - **A feature wins the corner**: when the top-right corner is needed for a meaningful feature (a document's dog-ear fold, a bookmark notch, a folder tab, a speech-bubble tail, a roof apex), the feature keeps its shape and *no other corner* is cut. An open container whose opening is at that corner (a tray, a bin) has nothing to cut.
  - Icons with **no container** (an arrow, a check, a cross, a magnifier handle) carry the feature on a stroke instead: **the stroke end furthest toward the top-right is squared** (a flat square end, not slanted), or, when that point is where the stroke turns, the joint is a **mitred point**. Every other end and join stays round. Points that carry meaning may hold it instead of the strict top-right one: an arrowhead's tip, a heart's point, a pencil's tip.
  - **Round forms** (a bell, a magnifier lens, a clock, an "i" in a circle) are not cut: the rounded body stays round and an inner stroke carries the squared end or mitred point (a clock hand, the stem of an "i", the magnifier handle). Icons made only of circles or fully rounded shapes with no inner stroke have none.
  - Goal: each icon shows **exactly one** cut or sharp feature, in the top-right where it has one.
  - 10 = rule applied exactly (or correctly absent); penalise a missing cut, one in the wrong place, more than one, a cut so small it reads as a dent or rendering error, a round end where the squared end belongs, loose or uneven radii on the other corners, or a cut forced where a feature should have won.
- \`distinctiveness\` — recognisable as this library's own drawing rather than a generic or copied icon, while keeping the conventional metaphor users expect. Penalise near-copies of common icon sets as much as gratuitous novelty.

${anchors}

## Feedback

For each candidate, give feedback items \`{part, issue, fix}\`. \`part\` must be one of the candidate's named parts below, or \`"general"\`:

${partList}

${feedbackRules}

${output('l2')}

Include every candidate listed above exactly once.
`;
}

export interface L3PromptInput {
  readonly arenas: readonly { file: string; arena: string; letters: readonly string[]; unmarked?: boolean }[];
}

export function l3Prompt(x: L3PromptInput): string {
  const list = x.arenas.map((a) => `- \`${a.file}\` — arena \`${a.arena}\`, entries ${a.letters.join(', ')}${a.unmarked ? ' — round form: score `signature` as family discipline (see below)' : ''}`).join('\n');
  const anyUnmarked = x.arenas.some((a) => a.unmarked);
  const unmarkedNote = anyUnmarked
    ? `\n\n**Round-form arenas** (marked "round form" above). For these concepts a disciplined set may deliberately put no sharp or squared feature at all, because one mitred tip on a fully round shape reads as a defect. In these arenas score \`signature\` for every entry as how well it carries a deliberate, recognisable treatment without a mark: consistent terminals, radii, stroke and proportions that clearly belong to one system. Do not reward or penalise the presence or absence of a sharp feature here.`
    : '';
  return `# Icon arena — council judge

You are one judge on a panel comparing icons. Be a demanding senior icon designer. Judge only what you see.

## What you are looking at

One PNG per arena in this folder:

${list}

In each arena, every row (A, B, C…) is a different icon for **the same concept**, from different icon sets, each at its own native stroke weight. Each row shows the icon at ${SIZES.join(', ')} px, rasterised 1:1, on a light band and a dark band. Judge the 16 px renders at their real size — that is what users see. The letter order is random and means nothing. Some arenas have fewer than six entries; an arena with a single entry is scored on its own.

## For every arena

1. **Rank all entries** from best to worst as a UI icon for this concept (\`ranking\`: every letter exactly once, best first, no ties). Weigh 16 px legibility most, then craft, then the rest.
2. **Score every entry** 0–10 in each category:
   - \`legibility16\` — reads instantly as the concept at 16 px, light and dark; no merging strokes, no mush.
   - \`craft\` — geometric precision: consistent stroke, clean joins and terminals, sensible radii, balanced optical weight, optically centred.
   - \`consistency\` — internal coherence: one stroke weight, one radius logic, proportions and detail level that look like part of a disciplined system.
   - \`signature\` — a recognisable, deliberate stylistic idea applied with discipline (not decoration, not generic). An idea of this kind can be a single rule, for example one cut feature in the same position on every icon: a chamfered corner on enclosed shapes, a squared stroke end or a pointed join on open drawings, everything else round. Score whatever idea each entry has on whether it is present and applied consistently, not on whether it matches this example.${unmarkedNote}
   - \`distinctiveness\` — has its own character while keeping the conventional metaphor; generic or derivative drawings score low.
3. **Feedback** for every entry: 1–4 items \`{entry, part, issue, fix}\`. \`part\` is the piece of the drawing in plain words (e.g. "handle", "top-right corner", "inner lines") or \`"general"\`.

${anchors}

${feedbackRules}

${output('l3')}

Include every arena listed above exactly once. Do not try to identify which icon set an entry comes from; it does not matter for the verdict.
`;
}
