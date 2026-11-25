# Castalia — decisions log

Captured during the planning interview on 2026-11-23. Each line is a settled decision unless marked OPEN.

## Scope
- Core: product UI + mobile apps, ~1,200 concepts.
- Brands pack: faithful single-colour marks, normalised to the grid only (no restyling). Separate package.
- Domain packs (in order): AI, Developer/infra, Health, Maps, E-commerce, Media, Coffee. ~600–800 icons.
- Total ≈ 2,000 base concepts (+ brands).

## Variants
- UI outline: every icon. viewBox 24, padding 2, live area 20, keylines (circle Ø20, square 18, rects 16×20 / 20×16).
- UI stroke 1.75, kept as editable stroke (not outlined). Used 16–36px.
- UI solid: only where an active/selected state makes sense (~350). UI size only in v1.
- Display: every icon gets a full master. viewBox 48, padding 4, live area 40, main stroke 2.5, hairline 1.25. Used from ~40px up. Radii scale ~1.6× (optical), not 2×.
- No duotone in v1.

## Style
- Four layers: Precision (always) · Signature (always, rule-based) · Character (library-wide, uniform) · Detail (variable by tier: lean / standard / rich, explicit detail budget).
- Hairline detail (former direction F) = Display/rich-tier tool. Dot accent (former D) = solid/active + status indicators.
- **Signature (2026-11-23 bake-off winner): `corner-tr`** — containers get one sharp top-right corner (miter), other corners r3; a corner the icon needs to read correctly (bookmark notch, dog-ear, folder tab, chat tail) overrides the signature. Other variants stay in the compiler for history only.
- **Signature extended (2026-11-23, after golden round 1):** icons without a container get the same idea: the stroke terminal or joint furthest to the top-right is squared (butt cap / mitre); everything else stays round. Containers keep the sharp top-right corner. Reason: round 1 scored signature/distinctiveness ~4–5 on every non-container icon.
- **Motion character: precise by default** (short, eased, small amplitude); `playful` (longer, springy, larger) ships as an opt-in preset.
- Signature bake-off: ran all 6 — C signature corner, B breathing gaps, C+B hybrid, A control. User picks from side-by-side gallery.

## Authoring
- Source of truth: TypeScript construction DSL (rulebook primitives → compiler → SVG). Rules enforced by compiler/linter.
- Deliverable: plain standalone SVG, `currentColor`, editable `stroke-width`.

## Hill-climbing
- Model B: user calibrates (bake-off winner + ~50-icon golden set approval), machines scale.
- Loop: generate → lint hard rules → render (16/24/48, light/dark, beside golden neighbours + Lucide/Phosphor/Tabler) → multi-provider council judges (16px legibility, golden-set consistency, signature, craft, distinctiveness) → keep best, mutate → stop on plateau/threshold → flag disagreements/low plateaus to user.

## Batches, judging & pass criterion
- Work in batches (~24 concepts, ~1 category). Loop until the batch passes:
  - L1 lint + pixel metrics (16px collisions, min gaps, ink density vs golden neighbours, optical centre, perceptual similarity to references → too-close fails). Every candidate.
  - L2 fast judge = Claude Opus 5.5 on the Secondary Claude instance, blind contact sheets (16 icons/sheet beside golden neighbours), council rubric. Every round. Watch for Opus-taste drift (≥2/3 rule guards it).
- Compute: subscriptions only, $0 API through Phase 3; revisit capped AI Gateway fallback if Phase 4 throughput is too slow.
  - L3 council: Claude Opus 5.5 · Codex (GPT) · Muse Wonder Full 1.0 (high effort). Blind arena per icon: ours vs same concept from Lucide, Phosphor, Tabler, Material Symbols, Iconoir (each at its own best default weight), shuffled A–F, 16/24/48px, light/dark.
- Icon passes: median rank #1 across the 3 judges AND ≥2 of 3 rank it first AND no rubric category < 8/10 (16px legibility, craft, golden-set consistency, signature, distinctiveness). No-reference concepts: closest equivalent + absolute bar ≥ 8.5 all categories.
- **Lean glyphs** (x, plus, minus, check, chevron, arrow, menu, dots, play, pause and similar lean-tier glyphs): signature and distinctiveness don't count; they must rank in the top 2 (median) and score ≥8.5 on legibility, craft and consistency. (2026-11-23) Glyphs are marked `glyph: true`; simple objects at the lean detail tier (bookmark, heart, folder) are not glyphs and keep the full rule. (2026-11-24)
- Batch passes when every icon passes.
- Fast-iteration infra (Phase 1): watch-mode rebuild+render of a batch < ~2s; judge feedback as `{icon, part, issue, fix}` tied to DSL named parts; feedback merged/deduped and weighted by judge agreement; per-round render history + diffs on review site; plateau detection → flag to user.

## Research & list
- Harvest metadata from ~11 libraries (Lucide, Tabler, Phosphor, Heroicons, Material Symbols, Iconoir, Remix, Radix, Bootstrap, Fluent, Hugeicons free), merge into concepts.
- Tiers: (1) user's actual usage — ~486 distinct Lucide icons across 32 projects in ~/src; (2) consensus ≥4/11 libs; (3) 3/11 reviewed individually; (4) domain sources for packs; (5) gaps no library covers (esp. AI/dev).
- 2026-11-23: core cut-off lowered from ≥5/11 to ≥4/11 libs. Heroicons and Radix are small sets, so ≥5 undercounted common concepts.
- Each concept: name, tags, category, tier, solid y/n, motion kind, source, reference renders.

## Naming
- Own names from scratch, no Lucide compatibility/aliases (internal mapping kept for research only).
- kebab-case, object-first; closed modifier vocabulary (-plus -minus -x -check -alert -off -lock -search -edit -share -sync -up/-down/-left/-right); no numbers; pack prefix only on clash; components `XxxIcon`; search tags per icon.

## Animation
- All four kinds: micro-interactions, state transitions (morph pairs), status loops, draw-on reveal. ~150–250 icons animate, only where meaningful.
- SVG ships with semantic parts (`data-part`, `data-origin`); consistent path direction; explicit morph pairs.
- Per-icon `*.motion.json` spec (environment-agnostic), using shared motion tokens from the rulebook.
- `ANIMATING.md` + installable agent skill: read spec → detect environment → map → reduced-motion → verify.
- Ready-made generators: CSS keyframes, Motion (React), Reanimated (RN/Expo). SwiftUI + Lottie via spec + mapping table, generators later.

## Brands
- Official press-kit mark, single colour, normalised to 24 grid + padding only. Metadata: official colour + guideline URL. L1 + light visual check only (no arena).
- Model mark when an official one exists, otherwise the lab mark.
- AI providers & tools (~25): Anthropic, Claude, OpenAI, Gemini, Mistral, Meta AI, xAI/Grok, DeepSeek, Perplexity, Hugging Face, Cursor, v0, Ollama, **Muse**, **Grok** …
- Open-weight labs & models (~35): Meta Llama, Mistral/Mixtral, Qwen (Alibaba), DeepSeek, Gemma (Google), Phi (Microsoft), Nemotron (NVIDIA), gpt-oss (OpenAI), Grok open weights, Kimi (Moonshot), GLM (Zhipu/Z.ai), MiniMax, Yi (01.AI), Baichuan, StepFun, Hunyuan (Tencent), ERNIE (Baidu), Granite (IBM), Falcon (TII), OLMo (AI2), Command (Cohere), Hermes (Nous Research), Exaone (LG), Liquid AI, Arctic (Snowflake), DBRX (Databricks), Stability AI, Black Forest Labs / FLUX …
- Social & communication (~25), Dev & infra (~35), Sign-in & platforms (~35) incl. **Garmin**, **Fellow**, Strava.

## Distribution & visibility
- GitHub repo (DSL, compiler, rulebook, pipeline, built SVGs), crafted website (search + copy SVG/JSX, doubles as review tool), npm package, shadcn-style `add` CLI.
- Start private (D); MIT-ready structure so going public is a switch. Pipeline/rulebook may stay private even if icons go public.

## Phases (assumed — confirm)
0 Research → 1 Foundation (DSL, compiler, linter, render harness, named parts, review site) → 2 Bake-off (signature + ~10-icon motion bake-off) → 3 Rulebook v1 + golden set → 4a user's ~486 icons (+ `add` CLI) → 4b rest of core → 4c packs → 4d brands → 5 distribution polish.

## OPEN
- ~~Library name~~ → **Castalia** (Hesse, The Glass Bead Game). npm `castalia` free as of 2026-11-23.
- ~~Tech stack~~ → pnpm + Turborepo TS monorepo (rulebook, packages/{dsl,compiler,lint,motion,castalia,cli}, icons/, pipeline/{research,render,climb}, build/ committed, apps/site Next.js on Vercel behind Deployment Protection). Rendering via resvg.
- ~~Brands list scope~~ → ~155 brands, see Brands section.

## Pass rule revision (2026-11-24, after golden round 2)
- **Beat the field on signature and distinctiveness.** In 40 golden arenas no entry from any library scored above 7.5 on distinctiveness, so an absolute ≥8 could not be met. With references, ours passes signature and distinctiveness when its median is at least the best reference's median + 0.5. Legibility, craft and consistency keep the absolute ≥8. Rank rule unchanged. No-reference concepts keep ≥8.5 everywhere. The L2 fast judge has no references, so it gates on the absolute three only.
- **Open drawings keep the squared top-right end.** It reads as a quiet family detail (judges score it ~5, level with the references); containers carry the visible signature (8–8.5). No stronger terminal feature.

## Loop speed-ups (2026-11-24)
- **Unchanged passing icons are carried forward, not re-judged.** With `--only-changed`, an icon whose latest L3 result is a pass and whose construction file is byte-identical (content hash recorded in the round's meta) to the round it passed in skips the council; the report marks it `carried: <round>`. A carried result is not a new data point for deltas or plateaus.
- **A full confirmation round is required.** A batch counts as passing only after one round in which every icon is judged and passes, with nothing carried. All-pass with carried icons is "passes pending a full confirmation round".
- **L2 is not run alongside L3.** L3 rounds go judge-prep → dispatch the council → collect. The L2 fast judge is only for L2-only screening rounds.

## Signature for unmarked round forms (2026-11-24, after golden round 3)

- Icons the rulebook draws with no signature mark (round or fully rounded forms: globe, gear, star, cloud, …; detected as "the compiled UI outline has no mark") are still judged on `signature`, but the judges are told to score it as family discipline without a mark: consistent terminals, radii, stroke and proportions. The presence or absence of a sharp feature is neither rewarded nor penalised in those arenas.
- The relative bar (best reference + 0.5) still applies to them.
- Round forms must never be given a squared corner to chase the score (round 4 tried this and was reverted).

## Golden loop paused for a character bake-off (2026-11-24, after golden round 5)

- **Why:** after 5 rounds the golden set stood at 7/50 passes, 10 icons plateaued and round 5 added no new passes. Scores rose about 0.2 per round. Almost every failure is on signature and distinctiveness (beat the best reference by 0.5) and on rank 1. Loosening the pass rule only reaches 11–12/50 (scores-only 12, rank ≤ 2 gives 11), so the bar is not the main cause. The set is clean and consistent but reads close to Lucide: one sharp top-right corner is too quiet to give the family its own look, and per-icon edits cannot fix a style-level gap.
- **Decision:** pause per-icon polishing. Add one or two library-wide **Character** traits on top of `corner-tr`, chosen by the user from a bake-off on the 8 comparison concepts (home, search, bell, chat, folder, calendar, heart, gear) beside the reference libraries. The winner goes into the rulebook, then the golden loop resumes (plateau counters reset, since the style changed).
- **Candidates (compiler-level, applied uniformly, no per-icon edits):**
  - `control`: current corner-tr.
  - `gaps`: corner-tr + breathing gaps where strokes meet (the existing `hybrid-tr`).
  - `chamfer`: the signature corner becomes a 45° chamfer instead of a sharp point (more visible at 16px); open forms cut their top-right terminal at 45°.
  - `tight`: container radii halved (outer 3 → 1.5, inner 2 → 1); the sharp top-right corner stays. Squarer, engineered proportions.
  - `leaf`: corner-tr plus a large bottom-left radius (outer × 1.5), the other two corners on outer. A diagonal axis that echoes the top-right signature.
- Open questions from round-5 implementers, deferred until after the bake-off: circle ring size (20 keyline vs the 16px-crisp 18.25), near-copy threshold on simple shapes, in-container detail spacing (4.5 forced by grid + gap), lone-stem 11.25 offset in symmetric containers, thin 45° glyphs.

## Character locked: chamfer + leaf (2026-11-24)

- **Owner's pick:** from the character bake-off, **chamfer + leaf**, combined into one signature variant, `chamfer-leaf-tr`, now `signature.selected`. `corner-tr` and the single traits (`chamfer-tr`, `leaf-tr`, `gaps-tr`, `tight-tr`) stay in the compiler for comparison; `chamfer-leaf` joins `characterVariants`.
- **Rule:**
  - Containers: a 45° chamfer on the top-right, mitred where it meets the sides; a leaf on the bottom-left; outer radius on the other corners.
  - Feature or opening: the feature-wins rule still holds at the top-right. A bottom-left that is a feature or an opening gets no leaf, and a mitred vertex is never rounded. The bottom-left occupant is found again after the chamfer inserts its vertex.
  - Open forms: the top-right terminal is cut at 45°, and joints stay mitred.
  - Round forms: unchanged. An inner element carries the slant.
- **Tokens:**

  | Token | Value | UI | Display |
  | --- | --- | --- | --- |
  | `character.chamfer` (chamfer legs) | 1 × `radii.outer` | 3 | 4.8 |
  | `character.leaf` (leaf radius) | 1.5 × `radii.outer` | 4.5 | 7.2 |

  The leaf radius joins `allowedRadii`. Chamfer legs and the leaf are clamped by their adjacent edges like every radius, so a short edge shrinks them (chat, home, download, log-out, filter; see rulebook/golden.md).
- **The slant follows `stroke-width`:**
  - The old cut was a filled polygon (`fill="currentColor"`). It froze the cut at the default width: a consumer's `stroke-width` changed the stroke but not the cut.
  - The new cut is drawn with a stroke. The last L = min(stroke, length / 2) of the stroke is trimmed and redrawn as a stub with `stroke-linecap="square"`, clipped by `clip-path` to a half-plane whose edge is the 45° face through the square cap's face midpoint.
  - At any width, the square cap reaches past the face, so the clip cuts a full 45° face through the same point. The trimmed stroke's round cap stays under the stub for widths up to 2·(L + hw).
  - The clip sits in a one-line `<defs>` after the root, with a deterministic id `castalia-<icon>[-display][-solid]-cut`. Contact sheets and the character page scope ids per symbol.
  - Checked with resvg at stroke-width 1.75 and 3.
  - If the far corner of the cut would leave the live area, the cut slides back along the stroke by at most hw (x, search); past that, and on curved ends (user), the end falls back to a square cap.
  - Motion origins and path lengths count the trimmed stretch, so the slant does not move them.
- **Next:** the golden loop resumes on the new style, with plateau counters reset. The judge rubric (signature, consistency) now describes the chamfer, the leaf and the slant.

## Chamfer tuned after golden round 6 (2026-11-24)

- **Why:** round 6, the first round on chamfer + leaf, passed 2/50 (round 5 on `corner-tr`: 7/50). The mean score stayed flat at 7.58 and the mean median rank fell from 2.64 to 3.14. Judge feedback:
  - At 16px the 3-unit chamfer reads as a one-pixel dent or a rendering artefact, not a feature. On small squares it turns the shape into an octagon; on short edges it takes a big bite.
  - The leaf makes containers lopsided ("like a pot or bag").
  - Slanted terminals render as stray pixels at 16px and thin spikes at 48px, worst on x, plus, minus and menu.
  - Suggestion: tighter radii on the other corners, so the cut stands out as the one deliberate corner.
- **Decision:** keep the chamfer as the house mark and tune it. `chamfer-tr` is redefined and becomes `signature.selected`; `chamfer-leaf-tr` (the round 6 style) stays in the compiler for comparison.
- **What changed:**
  - **Pixel-snapped legs.** The leg comes from a ladder, `radii.outer × character.chamferLegs` = 4.5 → 3 → 1.5 UI (3, 2, 1 px at 16px, since 1 px = 1.5 units), 7.2 → 4.8 → 2.4 Display. The compiler takes the first step that is at most `character.chamferFit` (0.4) of both edges at the corner and leaves no other stroke within a stroke width of the removed edge stretch (mail's flap, lock's shackle). Display compares against the same proportion, so it picks the same step. If no step fits, the corner stays a sharp mitred point; it is never a sub-pixel nick.
  - **Tight container radii.** Every other container corner is `signature.cornerRadius × character.tight` (1.5 UI, 2.4 Display), and kept feature vertices on `r.outer` / `r.inner` halve too. This applies to container shapes only; other shapes keep their radii. `allowedRadii` gains the tight values and drops the leaf.
  - **No leaf.** The bottom-left is an ordinary tight corner.
  - **Open forms** square their top-right terminal (the `corner-tr` square cap) or mitre the joint. No slant, and the locked style emits no `clip-path`. The slant code stays for `chamfer-leaf-tr`.
  - Round forms are unchanged.
- **Legs on the golden containers (UI):** 4.5 on bookmark, chat, calendar, image, credit-card; 3 on folder, mail, copy, lock, lock-open, home (eave); 1.5 on log-out; none (sharp) on download, share, filter; file keeps its dog-ear. See rulebook/golden.md.
- **Judging:** `styleEpoch.golden` moves to 7, so round 7 is the first round on the tuned style and plateau counters reset. The judge rubric and the implementer brief now describe the tuned chamfer, the tight radii and the squared open-form end.

## v2 style: squircle, per-size drawings (2026-11-24)
Supersedes the `corner-tr` / chamfer signature and the stroke 1.75 token. Full rules: [design-statement.md](design-statement.md).
- **Why:** the chamfer read as a gimmick, and ranking each icon against other libraries pulled the set toward generic shapes. Taste references are now Hugeicons (bubbly corners), Iconly (soft forms) and Fluent (small details); they guide the rules, never the drawing.
- Signature `squircle` (rulebook `signature.selected`): container corners are cubics that reach along each edge (reaches 1.2 / 1.5 / 2 / 3.5 / 4.5 / 5) with handles 0.8 of the way to the vertex, clamped to 45% of an edge. Pointed shapes become soft continuous forms (alert trigon).
- One physical stroke: 1.5px at 16/20/24 (2.25 / 1.8 / 1.5 units), 2.5 at display (48). Heavy weight = 2× (solid search handle).
- Each size ships as its own drawing: targets `ui-16`, `ui-20`, `ui`, `ui-solid-16`, `ui-solid-20`, `ui-solid`, `display`. Details carry `min` (16/20/24) and drop below it. 16/20/24 are pixel-snapped (anchors to `k/2 + .25` px, everything else warped between them).
- Solid: container filled, interior details cut out through an SVG mask (`knock`), parts outside the container stay lines, round holes are even-odd discs. Direction glyphs have no solid.
- Live area: centrelines stay inside 2..22; ink may reach half a stroke into the padding, plus a quarter pixel of snapping. Round and pointed forms may overshoot slightly.
- Seed set (12): search, file, folder, calendar, mail, bell, user, gear, heart, pencil, triangle-alert, arrow-right. Calendar is `rich` tier (5 date dots).
- The 38 other v1 icons and the v1-only tests were deleted (2026-11-24); they get redrawn on v2 rules from scratch.
- The v1 signature code (chamfer, leaf, corner variants, `legacyGrids`, the bake-off tools, `rulebook/golden.md`) was deleted the same day.
- Judging: automated checks (lint, pixel metrics) are the gate. LLM judges only check that the metaphor reads; no style ranking against other libraries.

## Climb: blind meaning check replaces arena ranking (2026-11-24)
Supersedes "Hill-climbing" and "Batches, judging & pass criterion" above. Runbook: [pipeline/climb/ORCHESTRATION.md](../pipeline/climb/ORCHESTRATION.md).
- **Why:** ranking each icon in an arena against Lucide, Phosphor, Tabler and the rest pulled the set toward generic shapes and graded style, which the rules now own. The one thing a model can judge that lint cannot is whether the picture says what it should.
- **L1 gate (CLI):** lint in every target; in the 16px drawing no collision and optical centre ≤ 1px; ink 0.55–1.8× the seed-set median at 16px (warn outside 0.75–1.33; lean icons may run light); not a near-copy (≥ 0.92 similarity) of a reference library's drawing of the same concept. Reference libraries are used only here.
- **Meaning test:** each L1-passing icon is shown alone (16px and 24px drawings at 16/24/48, light and dark) under a shuffled code. Three judges (Opus, Codex, Muse) give up to 3 short names, best first. An icon passes when ≥ 2 of 3 first guesses contain an accepted name: the id, its concepts, every library's name for them, or a hand list (`meaning.json`).
- One icon per image on purpose: a sheet lets a judge name icons by elimination.
- No carry-forward, plateau scoring, L2 screening or confirmation rounds: every round re-asks about every icon, and an icon that fails twice the same way goes to the user as a metaphor question.
- The pre-release human naming test (~80% correct, design statement "Checks") still stands; this is the machine stand-in during development.
