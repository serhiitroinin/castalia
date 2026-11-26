# Brief: drawing new Castalia icons

Castalia is an SVG icon library at <repo> (pnpm TS monorepo). Icons are
TypeScript constructions, one per file, `icons/<id>.ts`, built with `@castalia/dsl`. The 12 seed icons in
`icons/` define the style; your new icons must look like members of the same family.

## Read first
1. `docs/design-statement.md` — the v2 style rules (squircle corners from the reach ladder, 1.5px stroke at
   16/20/24, each size its own drawing, `min` for details, pixel snapping, solids with `knock`, glyphs).
2. `packages/dsl/README.md` — the DSL (primitives, options, `glyph: true`, `solid: true`, parts, motion).
3. `rulebook/tokens.ts` — every number you may use (radii, reaches, keylines, naming rules, modifiers).
4. Existing icons in `icons/` (there are many now). Before drawing, list `icons/` and open every icon related to
   yours (same object, same family, e.g. other arrows, other files, other circles/squares). Reuse their exported
   helpers and proportions so the set stays one family; import from them rather than redrawing. You may not edit existing icons; if a helper is not exported, copy the few numbers you need. Useful seed patterns:
   - `icons/arrow-right.ts` — a bare glyph (`glyph: true`).
   - `icons/folder.ts`, `icons/file.ts`, `icons/calendar.ts` — containers, squircle reaches, `knock` + `min`.
   - `icons/gear.ts`, `icons/heart.ts`, `icons/user.ts` — a 16px-only branch (`stroke / s(1) > 2` or `stroke > 2`).
   - `icons/bell.ts`, `icons/pencil.ts` — parts with pivots and motion recipes from `icons/_motion.ts`.
5. `research/concepts.json` — your concept's entry (tier, `solid`, `motion`, tags, category). Use its
   `tier` and `solid` flag. Motion: add a recipe only if a helper in `icons/_motion.ts` fits; don't edit that file.

## Rules
- Create only the files named in your task, `icons/<id>.ts`. Do not edit any other file: no `icons/index.ts`,
  no `icons/_motion.ts`, no seed icons, rulebook, pipeline, `build/`, snapshots, docs.
- Ids are fixed (given in your task). Tags: 4–8 plain search words.
- Draw it yourself from the rules. Don't trace or copy another library. The L1 check rejects near-copies
  (≥ ~0.92 similarity to a reference library's drawing of the same concept); if you hit it, change the
  construction (proportions, how parts meet, corner reaches), not just the weight.
- Icons within your group must be visibly one family (same base shapes, same proportions, shared helpers
  in your files are fine — e.g. a `circle-plus` uses the same plus as `plus`).
- Check from the repo root with `node pipeline/climb/dist/cli.js l1 --icons <id1>,<id2>,…`. The pipeline is
  already built: do NOT run `pnpm climb`, `pnpm build`, any `tsc`, or the render build — other agents work in
  parallel. Every icon must print `ok`. Fix warnings when cheap; a glyph running light on ink is expected.
- Look at your drawings: render the 16px and 24px SVGs to PNG (e.g. via the pipeline's exported compile
  functions or `@resvg/resvg-js` if available in node_modules) at 1× and zoomed, outline and solid. Judge them
  like a user would: would someone name this instantly at 16px?
- Do not read anything under `pipeline/climb/.runs/`.
- Scratch files go in your own folder `$TMPDIR/castalia-<your first icon id>/` (other drawers run at the same time; never use a shared path). Delete it when done. Create no other files in the repo. Do not commit.

## Accepted names
For each icon write `$TMPDIR/castalia-accept/<id>.json`: a JSON array of 0–6 extra names a user would naturally
call this exact icon in a UI (the action it performs or common synonyms, e.g. eye → ["show","view"], trash →
["delete","bin"]). Not names of neighbouring concepts (no "share" for upload). Lower case, plain words. The id and
library names are accepted automatically, so leave those out. Create the folder if missing.

## Hand back
Keep it short. One line per icon only when there's a choice worth knowing (shared helper, 16px branch, a
known weakness). Then one line: `L1: N/N ok` (list any icon that is not ok and why).
