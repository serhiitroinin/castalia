# Climb orchestration

This file is for the agent that runs the hill-climbing loop (see docs/decisions.md, "Hill-climbing" and "Batches, judging & pass criterion"). The CLI makes packets and does the arithmetic. You dispatch judges and implementers. Nothing here calls a model API.

Run commands from the repo root: `pnpm climb <cmd> …`. It builds `@castalia/climb` and its dependencies first. Everything is written under `pipeline/climb/.runs/<batch>/` (gitignored). Reference SVGs are cached in `pipeline/climb/.cache/refs/`.

## Judges

| level | judges | when | passes if |
| --- | --- | --- | --- |
| L1 | the CLI (lint + pixel metrics) | every `prepare` | no lint error, no 16px collision, optical centre (midpoint of ink box centre and centroid) ≤ 1px, ink 0.55–1.8× golden neighbours (lean tier: light only warns), not a near-copy of a reference |
| L2 | 1 fast judge: Claude Opus 5.5 | L2-only screening rounds (never alongside L3) | legibility16, craft, consistency ≥ 8 → `l2-pass` (ready for the council); signature and distinctiveness are advisory at L2 (no references to beat) |
| L3 | council of 3: Opus 5.5, Codex (GPT), Muse Wonder | every L3 round | see "Pass rule" |

Use the same judge ids every round (`opus`, `codex`, `muse` for L3; `opus-fast` for L2). Ranks, deltas and disagreement flags are keyed by judge id.

## One round (L3)

```
1. pnpm climb judge-prep --batch B --icons home,chat,…     # first round only; later rounds omit --icons
   pnpm climb judge-prep --batch B --round R --only-changed # later rounds: new round R from the current icons/*.ts,
                                                           # unchanged passes carried forward, not re-judged
   → L1 + L3 packet, one leak-checked copy per judge in $TMPDIR/castalia-judge-rRR/l3-<judge>/, and a task per judge
2. dispatch the 3 judges in parallel, each with its own task text exactly as printed (verdicts land in
   $TMPDIR/castalia-judge-rRR/out/l3-<judge>.json)
3. pnpm climb collect --batch B --round R                  # ingest + score → table, l3/report.md, briefs/*.md
4. read the flags in the table and the "Flags for the user" section of the report; surface plateaus and disagreements
5. for every briefs/<icon>.md: dispatch one implementer agent with the brief (one icon per agent)
6. pnpm climb history --batch B                            # trajectory + .runs/B/review.html
7. repeat with R+1 until collect prints BATCH PASSES, or a plateau needs the user
```

`judge-prep --round R` with a new R starts that round; without `--round` it reuses the latest round. `--json` prints `{round, judges: [{judge, dir, out, task}]}` for scripted dispatch. `collect` stops if fewer than 3 verdict files exist (it lists the missing paths) or if any verdict fails validation.

**Carry-forward.** `prepare` records a hash of each construction file in `meta.json`. With `--only-changed`, an icon whose latest scored L3 status is `pass` and whose construction is byte-identical to the round it passed in is left out of the arenas; `score` reports it as `pass`, `carried: <round>`, with no score, delta or plateau data point. A passing round prepared before hashes existed counts as changed unless you list the icon in `--assume-unchanged ids`. L1 still runs on every icon.

**Confirmation round.** A batch counts as passing only when every icon passes in one round with nothing carried. When everything passes but some icons were carried, `collect` prints "batch passes pending a full confirmation round": run `judge-prep` once more for a new round **without** `--only-changed` and collect it.

**L2 screening.** The L2 fast judge is for L2-only rounds (e.g. a quick screen of a new batch before spending council time). Do not run it alongside L3 in the same round. For a screening round: `pnpm climb prepare --batch B --level l2`, dispatch `opus-fast` on `.runs/B/round-RR/l2/packet` (copy it to `$TMPDIR` first), `pnpm climb ingest --batch B --round R --judge opus-fast --file <verdict.json>`, `pnpm climb score --batch B --round R --level l2`.

The lower-level commands still work: `prepare --level l3 [--only-changed]`, `ingest`, `score`.

If a judge's verdict fails validation, `ingest` exits with code 2 and lists every problem. Send the judge those messages and ask for a corrected file. Do not fix verdicts by hand.

## Keeping judges blind

- **Hand a judge only its own copy of the `packet/` folder.** `judge-prep` makes the copies (one per judge, old copies wiped) and fails loudly if any `.md`/`.json` in them names a library or the project, or if a key file slipped in. Give the judge that path and the output path, using the printed task text.
- **Never pass these to a judge:** `l3/key.json`, `l2/manifest.json`, `meta.json`, `l1.json`, `renders/`, `report.md`, `feedback.json`, earlier verdicts, or anything in `.cache/refs/`.
- **Never name a library** (Lucide, Phosphor, Tabler, Material, Iconoir, Castalia) or say which entry is ours, either in your dispatch message or in a follow-up.
- **Do not tell a judge the round number, previous scores, or what other judges said.** Each judge starts fresh every round. A new round reshuffles the letters.
- If a judge asks which entry is ours, answer "it doesn't matter for the verdict".

## Judge instructions (paste as-is)

L2 and L3 use the same text. `judge-prep` prints it with the paths filled in; otherwise fill in the two paths:

> You are a judge. Everything you need is in the folder `<PACKET_DIR>`. Read `prompt.md` there and follow it exactly. Look at every PNG it lists, at real size as well as zoomed. Write your verdict as a single JSON object to `<OUTPUT_FILE>`, validating against `schema.json` in the same folder. Do not read any other files or folders, and do not search the web. Reply with only the output path when done.

Codex: run it with the packet as its working directory and image input enabled. Muse Wonder: attach the PNGs plus `prompt.md` and `schema.json`, then save the JSON it returns to the output file.

## Implementer instructions (paste with the brief)

> Improve one icon. Your brief is below. Edit only the construction file it names. Do not edit the rulebook, the compiler or other icons. Before you finish, run the L1 check from the brief until it says ok. Then report, one line per feedback item, what you changed or why you skipped it.
>
> <contents of briefs/<icon>.md>

Implementers may read `report.md`, but must not see `key.json` or raw verdicts. Those tell them which library beat them, and that invites copying. L1 fails near-copies anyway.

## Pass rule (computed by `score`)

For each icon, at L3 with 3 expected judges (`--judges N` to change):

- **median rank = 1**, and
- **at least 2/3 of the expected judges rank ours first**, and
- **`legibility16`, `craft` and `consistency` medians across judges ≥ 8**, and
- **`signature` and `distinctiveness` medians ≥ the best reference's median + 0.5** (beat the field; no library scores ≥ 8 on these, 2026-11-24).
- **No reference** (no arena library maps the concept; `noReference` in key.json): rank is ignored and every category median must be ≥ 8.5.
- **Closest equivalent** (references come from `concept-aliases.json` `equivalents`): the rank rule and ≥ 8.5 both apply. `renames` (e.g. `chat` → `message-square`) are the same concept and use the normal bar.
- **Lean glyphs** (`glyph: true` in the construction: x, plus, minus, check, chevron, bare arrows, menu, dots, play, pause and the like; a lean-tier *object* such as bookmark or heart is not a glyph): `signature` and `distinctiveness` do not count. They pass with **median rank ≤ 2** (no firsts requirement) and **`legibility16`, `craft` and `consistency` medians ≥ 8.5**. Without references the rank part is skipped. The L2 gate for them is the same three categories at 8.5. `prepare` records the glyph list in `meta.json`; rounds prepared earlier read `glyph: true` from the construction file. The report marks them `(lean)`, lists them, and shows `–` for the two uncounted categories.
- **Fewer verdicts than expected:** the status is `pending`, never pass.
- The batch passes when every icon passes in one round with nothing carried forward (a full confirmation round). An icon that fails L1 counts as not passing. The near-copy L1 rule is the same for every tier.

`score` = the mean of the category medians (for lean glyphs, of the three counted ones). The report shows it with Δ against the same level in the previous round.

## Plateau

An icon has plateaued when it has more than 3 scored rounds and the best score of the last 3 beats the best before them by less than 0.25. Thresholds are in `src/config.ts` (`plateauRule`). A plateau is flagged in the report and in `review.html`. Stop dispatching implementers for that icon and ask the user. Usually the metaphor or the construction needs a rethink, not another polish pass.

Other flags to pass on: judge disagreement (rank spread ≥ 3 or a category spread ≥ 3), and feedback on part names the construction does not have. That feedback is kept under `general`, and the judge's wording is preserved.

## Files

```
.runs/<batch>/
  batch.json                 icon ids → construction files
  review.html                written by `history`: self-contained, open in a browser
  round-NN/
    meta.json (incl. construction hashes)  l1.json  renders/<id>.svg, <id>@<px>-<theme>.png
    l2/packet/{prompt.md, schema.json, sheet-NN.png}    ← judge sees only this
    l2/manifest.json  l2/{score.json, feedback.json, report.md}
    l3/packet/{prompt.md, schema.json, arena-<id>.png}  ← judge sees only this
    l3/key.json (incl. carried icons)  l3/{score.json, feedback.json, report.md}
    verdicts/<level>/<judge>.raw.json, <judge>.json     raw + unblinded
    briefs/<icon>.md    one per non-passing icon, from the last scored level
```

## Dry run / testing

`pnpm climb fake-verdicts --batch B --round R --level l3 --out <dir>` writes synthetic verdicts for `fake-a`, `fake-b` and `fake-c`. They are generated **from the key**, so they are not blind and must never stand in for a judge. They exist only to exercise the pipeline.
