# Gap concepts

Concepts that no mainstream library covers well. Each one also sits inside its pack JSON with `"source": ["gap"]`. There are 65 in total: AI 32, Dev 15, Health 7, Coffee 7, E-commerce 2, Maps 1, Media 1.

## Method

- **Rule:** a concept counts as a gap when at most one of Lucide, Tabler, Phosphor, Material Symbols and Hugeicons has an icon for it **in that meaning**. A shared name with a different meaning does not count. For example, Material `memory` is a RAM chip, not agent memory, and Lucide `router` is network hardware, not a model router.
- **Name lists checked on 2026-11-23:**
  - Lucide: 2,103 names, from `lucide.dev/api/tags`.
  - Tabler: 5,491 outline icons, from the GitHub tree.
  - Phosphor: 1,530 names, from `phosphor-icons/core` `src/icons.ts`.
  - Material Symbols: 4,304 codepoints, from `google/material-design-icons`.
- **Hugeicons was not checked by machine** because it has no public free name list without npm. Spot-checks are still needed before final sign-off.
- **The last column of each table** shows the closest existing names, so a reviewer can see why each concept counts as a gap.
- **Concepts dropped from the gap list after the check.** These stay in their packs as ordinary domain concepts:
  - `dev:conflict`: Lucide has `git-merge-conflict` and Tabler has `git-pull-request-conflict`.
  - `dev:canary`: Tabler has `canary`.
  - `ai:sandbox`: Tabler has `sandbox`.
  - `ai:reasoning-effort`: Tabler has `thinking-low`, `thinking-medium` and `thinking-high`.
  - Many coffee and running long-tail items have no library coverage either, but they stay `domain`. The gap list is kept to the concepts with the most product value.
- **Covered by only one library, so still treated as gaps:**
  - `ai:mcp-server`: Tabler `mcp`, a protocol glyph only.
  - `ai:subagent` and `ai:agent-team`: Tabler `ai-agent` and `ai-agents`.
  - `ai:token`: Material `token`.
  - `health:aerobic-capacity`: Material `vo2_max`.
  - `ai:approval`: Material `approval`.

## Top picks (most distinctive, highest product value)

1. `ai:context-window`: capsule meter with tick marks and a usage fill. Animated as a `state`.
2. `ai:tool-call` / `ai:tool-result`: a wrench inside `( )` with an outgoing arrow, and the same glyph with a returning arrow. They form a morph pair.
3. `ai:agent-handoff`: two agent heads passing a baton.
4. `ai:subagent`: a parent agent node with a dotted link to a smaller child node.
5. `ai:prompt-cache`: a prompt box with a lightning bolt over a small cylinder.
6. `ai:reasoning`: a thought bubble holding a zigzag path of three dots. Animated as a `loop`.
7. `ai:mcp-server`: a server unit with a neutral protocol emblem (three interlinked loops), not a brand mark.
8. `dev:worktree`: one repo trunk splitting into two side-by-side checkouts.
9. `dev:feature-flag`: a flag whose pole is a toggle switch. Animated as a `state`.
10. `health:heart-rate-zone`: a heart next to a five-segment bar with one zone lit.

Also strong: `dev:preview-deployment`, `dev:oidc`, `ai:eval-judge`, `ai:guardrail`, `health:cadence`, `coffee:portafilter`, `coffee:grind-size`.

## Gap list

### ai

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `ai:model-router` | One input line forking to three small model glyphs with a switch node; distinct from network router by model cubes at branch ends. | `router` / `router-off`, `router` / — / `nest_wifi_router`, `router`, `router_off` |
| `ai:model-weights` | Stack of layered slabs with a small download arrow; reads as weights file, not database (no cylinder). | `weight`, `weight-tilde` / `weight` / — / `line_weight`, `monitor_weight`, `monitor_weight_gain` |
| `ai:system-prompt` | Document with a gear tab and a chevron prompt line on top; system-level instructions. | — / `prompt` / — / `prompt_suggestion` |
| `ai:conversation-branch` | Chat bubble with a branching line into two smaller bubbles. | `git-branch`, `git-branch-minus`, `git-branch-plus` / `git-branch-check`, `git-branch-deleted`, `git-branch-x` / `git-branch` / — |
| `ai:structured-output` | Curly braces enclosing a checklist of fields; schema-constrained output. | — / `json`, `schema-off`, `schema` / — / `file_json`, `schema` |
| `ai:subagent` | Large agent node with a dotted connector to a smaller agent node below. | — / `ai-agent`, `ai-agents` / — / `real_estate_agent`, `support_agent` |
| `ai:agent-handoff` | Two agent heads with a baton/arrow passing from left to right. | — / `ai-agent`, `ai-agents` / — / `real_estate_agent`, `support_agent` |
| `ai:agent-loop` | Circular three-segment loop (plan, act, observe) with dots at joints. | — / `ai-agent`, `ai-agents` / — / `real_estate_agent`, `support_agent` |
| `ai:agent-team` | One orchestrator node fanning to three agent heads. | — / `ai-agents` / — / — |
| `ai:agent-trace` | Vertical timeline of nested span bars with a spark on root; agent run trace. | — / `http-trace-off`, `http-trace`, `scan-traces` / — / — |
| `ai:approval` | Hand raised beside a check-shield; human approves agent action. | — / — / — / `approval`, `approval_delegation`, `approval_delegation_off` |
| `ai:skill` | Folded paper with a lightning bolt; packaged agent skill. | — / — / — / `skillet`, `skillet_cooktop` |
| `ai:memory` | Brain outline with a bookmark ribbon; persistent memory (not core brain). | `memory-stick` / `memory` / `memory` / `memory`, `memory_alt` |
| `ai:reasoning` | Thought bubble containing a zigzag path of three dots; extended thinking. | — / `brand-reason`, `thinking-high`, `thinking-low` / — / — |
| `ai:computer-use` | Monitor with a robot-hand cursor clicking; agent operating a GUI. | `computer` / `device-computer-camera-2`, `device-computer-camera-off`, `device-computer-camera` / `computer-tower` / `computer`, `computer_arrow_up`, `computer_cancel` |
| `ai:tool-call` | Wrench inside parentheses ( ) with outgoing arrow; model calling a function. | `pen-tool`, `tool-case`, `toolbox` / `tool`, `tools-kitchen-2-off`, `tools-kitchen-2` / `compass-tool`, `stool`, `toolbox` / `arrow_selector_tool`, `home_improvement_and_tools`, `pan_tool` |
| `ai:tool-result` | Parentheses with return arrow pointing back in and a check. | `pen-tool`, `tool-case`, `toolbox` / `tool`, `tools-kitchen-2-off`, `tools-kitchen-2` / `compass-tool`, `stool`, `toolbox` / `arrow_selector_tool`, `home_improvement_and_tools`, `pan_tool` |
| `ai:mcp-server` | Server rack unit with three interlinked loops emblem (protocol), not a brand mark. | — / `mcp` / — / — |
| `ai:context-window` | Horizontal capsule meter with tick marks and partial fill; context usage. | — / — / — / `contextual_token`, `contextual_token_add` |
| `ai:context-compact` | Context capsule with inward arrows squeezing it. | — / `chevron-compact-down`, `chevron-compact-left`, `chevron-compact-right` / — / `compress`, `view_compact`, `view_compact_alt` |
| `ai:token` | Hexagonal coin with a T-like split glyph; must not read as currency (no $). | — / — / — / `contextual_token`, `contextual_token_add`, `generating_tokens` |
| `ai:prompt-cache` | Prompt box with a lightning bolt over a small database cylinder. | — / — / — / `cached` |
| `ai:embedding` | Text line converting via arrow into a row of dots/vector bar. | `vector-polygon`, `vector-square` / `file-vector`, `vector-bezier-2`, `vector-bezier-arc` / `vector-three`, `vector-two` / — |
| `ai:vector-store` | Cylinder with three arrows radiating from a point (vectors). | `vector-polygon`, `vector-square` / `file-vector`, `vector-bezier-2`, `vector-bezier-arc` / `vector-three`, `vector-two` / — |
| `ai:retrieval` | Magnifier pulling a document into a spark; retrieval augmented generation. | — / `alarm-average`, `car-garage`, `drag-drop-2` / `garage`, `paragraph` / `drag_click`, `drag_handle`, `drag_indicator` |
| `ai:fine-tune` | Model cube with a tuning slider beneath. | — / — / — / `discover_tune`, `tune` |
| `ai:eval` | Clipboard with a gauge arc and check. | — / — / — / — |
| `ai:eval-judge` | Gavel with a spark head. | `gavel` / `gavel` / `gavel` / `gavel` |
| `ai:guardrail` | Shield with a horizontal rail across a path line. | — / `brand-guardian` / — / `guardian` |
| `ai:hallucination` | Spark with a wavy dashed shadow / question mark. | — / — / — / — |
| `ai:voice-mode` | Circle containing animated waveform bars with spark. | `voicemail` / `file-invoice`, `invoice`, `voice-2` / `invoice`, `voicemail` / `auto_detect_voice`, `keyboard_voice`, `record_voice_over` |
| `ai:artifact` | Rounded panel with a spark tab and code/preview split; generated artifact. | — / — / — / — |

### coffee

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `coffee:cone-dripper` | Conical dripper with spiral ribs and single large hole, side handle; 60-degree flare distinguishes from Kalita. | — / — / — / — |
| `coffee:aeropress` | Cylindrical chamber with plunger and hex/round cap seated on a mug. | `face-expressionless` / `brand-cypress`, `brand-wordpress`, `wash-press` / — / `blood_pressure`, `compress`, `nest_wake_on_press` |
| `coffee:moka-pot` | Octagonal waisted pot with lid knob and handle. | `cooking-pot`, `plant-pot`, `spotlight` / `brand-spotify`, `teapot` / `cooking-pot`, `potted-plant`, `spotify-logo` / `potted_plant`, `stockpot` |
| `coffee:gooseneck-kettle` | Kettle with swan-neck spout and thermometer dial on lid; must not read as teapot. | — / — / — / `kettle` |
| `coffee:portafilter` | Basket with long handle and two spouts. | — / — / — / — |
| `coffee:grind-size` | Three dots of increasing size under a dial. | — / `brand-grindr` / — / — |
| `coffee:brew-ratio` | Bean and droplet separated by colon. | `iteration-ccw`, `iteration-cw`, `ratio` / `arrow-iteration`, `aspect-ratio-off`, `aspect-ratio` / `math-operations` / `app_registration`, `aspect_ratio`, `celebration` |

### dev

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `dev:worktree` | Single repo trunk branching to two folder glyphs side by side. | — / — / — / — |
| `dev:rebase` | Commits lifted along an arc onto a new base line. | — / `brand-firebase` / — / `rebase`, `rebase_edit` |
| `dev:stash` | Drawer tray with a diff +/- card going in. | — / — / — / — |
| `dev:monorepo` | One large box containing a grid of four smaller boxes, shared root line. | — / — / — / — |
| `dev:environment-variable` | Key on a $ sign document. | `variable` / `brand-envato`, `brand-openvpn`, `code-variable-minus` / `envelope`, `envelope-open`, `envelope-simple` / `source_environment`, `variable_add`, `variable_insert` |
| `dev:preview-deployment` | Browser window with eye and a branch glyph in title bar. | — / — / — / `deployed_code`, `deployed_code_account`, `deployed_code_alert` |
| `dev:feature-flag` | Flag whose pole is a toggle switch. | `flag`, `flag-off`, `flag-triangle-left` / `flag-2-off`, `flag-2`, `flag-3` / `flag`, `flag-banner`, `flag-banner-fold` / `bookmark_flag`, `emoji_flags`, `flag` |
| `dev:edge-region` | Globe with three pinned nodes at the rim. | — / `brand-edge` / `train-regional` / `arrow_and_edge`, `arrow_or_edge`, `edgesensor_high` |
| `dev:pod` | Pea-pod style rounded hull with two container cubes. | `podium` / `podium-off`, `podium` / — / `podcasts`, `podiatry`, `podium` |
| `dev:queue` | Row of envelopes entering a tube. | — / `git-merge-queue`, `queue-pop-in`, `queue-pop-out` / `queue` / `add_to_queue`, `cloud_queue`, `queue` |
| `dev:dead-letter` | Envelope with x in a tray. | `circle-letter-a`, `circle-letter-b`, `circle-letter-c` / `brand-letterboxd`, `circle-dashed-letter-a`, `circle-dashed-letter-b` / `letter-circle-h`, `letter-circle-p`, `letter-circle-v` / `format_letter_spacing`, `format_letter_spacing_2`, `format_letter_spacing_standard` |
| `dev:cron` | Clock with five asterisk dots under it. | — / — / — / `auto_schedule`, `cancel_schedule_send`, `schedule` |
| `dev:rate-limit` | Gauge with stopper bar. | `vibrate`, `vibrate-off` / `heart-rate-monitor`, `karate` / `strategy`, `vibrate` / `corporate_fare`, `mobile_vibrate`, `person_celebrate` |
| `dev:oidc` | Id badge with an open circle O and key bit. | — / — / — / — |
| `dev:jwt` | Three-segment token bar separated by dots. | — / — / — / — |

### ecommerce

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `ecommerce:buy-now-pay-later` | Card split into four segments with clock. | — / — / — / — |
| `ecommerce:three-d-secure` | Card with shield and phone. | — / — / — / `nest_secure_alarm` |

### health

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `health:pace` | Stopwatch with a forward chevron trail; pace not speed (speed uses gauge). | `align-horizontal-space-around`, `align-horizontal-space-between`, `align-vertical-space-around` / `backspace`, `brand-spacehey`, `space-off` / `backspace` / `align_justify_space_around`, `align_justify_space_between`, `align_justify_space_even` |
| `health:cadence` | Two footprints with metronome tick arc above. | `metronome` / `metronome` / `metronome` / `cadence` |
| `health:interval` | Bars alternating tall/short (work/rest) beneath a timer. | — / — / — / — |
| `health:race` | Race bib with safety pins. | `braces`, `file-braces`, `file-braces-corner` / `bible`, `braces-off`, `braces` / — / — |
| `health:running-shoe` | Running shoe side profile with sole tread and heel tab. | `sport-shoe` / `horseshoe`, `shoe-off`, `shoe` / `sneaker`, `sneaker-move` / `shoe_cleats`, `snowshoeing` |
| `health:heart-rate-zone` | Heart beside a five-segment stacked bar with one segment highlighted. | — / `heart-rate-monitor`, `timezone` / — / `activity_zone`, `auto_activity_zone`, `detection_and_zone` |
| `health:aerobic-capacity` | Lungs with an upward capacity gauge needle. | — / `lungs-off`, `lungs` / — / `vo2_max` |

### maps

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `maps:isochrone` | Concentric irregular rings around a pin. | — / — / — / — |

### media

| id | what it depicts | nearest existing names (Lucide / Tabler / Phosphor / Material) |
|---|---|---|
| `media:knob` | Circle with pointer notch and tick arc. | — / `dialpad-off`, `dialpad` / — / `dialer_sip`, `dialogs`, `dialpad` |