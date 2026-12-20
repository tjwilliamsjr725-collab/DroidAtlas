# DroidAtlas — game data 1.2.6

Current production: Workshop Paint Batch 1 and seasonal Information menus (December 2, 2026), owner-confirmed live. [Developer documentation](docs/README.md) is the starting point. Default, Red, Yellow, Blue, Worker Green, Astromech Purple, Battle Orange, Christmas Command, Midnight Celebration and Cupid’s Cantina are selectable; game data remains 1.2.6. [Release AAR](docs/WORKSHOP_PAINT_BATCH_1_AAR.md).

Data update to the working production 1.2 app, preserving its layout and original artwork. The approved green crystal image replaces the missing Kyber plaque; rebirth numbers remain live text. Blue and purple crystal artwork is retained as optional assets, not automatically assigned to rebirth requirements.

## Changes

- Six cycles through RB50 (300 records), with required droids, minimum variants and separate evidence status for requirements and credits.
- Expanded roster and distinct Kyber collection states. Proto-Roller remains Legendary; Scourge Prime is Iconic with class unresolved.
- “Reported last need” shows the final rebirth use in the selected cycle and its required variant, not the variant needed immediately. For Cycle 1 RB2, BDX Explorer and 2BB recur at RB36 as Kyber; Bal-Core has no later reported use in that cycle.
- Exact historical Droidex tracking, search, filters, bulk controls and 28 Fusion recipes retained; all ingredient combinations owner-reported verified in-game. Selling does not clear history, and higher variants never imply acquisition of lower variants or present ownership.
- Collection export in the information dialog, raw backup before the first edit, corrupt-save write protection and retained unknown historical entries.
- Existing installed app updates its cache; unrelated caches and localStorage are preserved.

## Evidence and unknowns

Official developer notes confirm the [Cycle 6 rework](https://communities.epicgames.com/thread/patch-notes-v1-35/R5TN), [Scourge rebirth exception](https://communities.epicgames.com/thread/patch-notes-v1-36-0/OAFy), and [Scourge Prime Iconic rarity](https://communities.epicgames.com/thread/v1-37-0-patch-notes/DsCl).

All 240 requirement rows agree between [Droidex](https://droidex.dubtrackr.win/droid-tycoon-tools/rebirth-cycles/) and [Tycoon Tools](https://www.tycoon-tools.com/droid-tycoon/rebirth-requirements/), after name/order normalization, in the November 5, 2026 review. Agreement is community corroboration, not direct in-game certification. The December 20 candidate adds field-level source provenance, five evidence labels, and a targeted conflict queue; see [Data Verification](docs/DATA_VERIFICATION.md).

**RB36 exact credits remain unresolved for paths 1, 2, 3, 5 and 6:** sources report 1.19Qa versus 1.2Qa. Path 4 is directly verified at 1.19Qa. Current roster completeness, exact upgrade/activation costs, Kyber activation requirements, Scourge collection eligibility and Scourge Prime class still need direct in-game evidence. Do not use the last-need number as a guarantee that selling is safe for fusion, income, other cycles or Scourgedex turn-ins.

## Collection safety

The collection key remains `droidatlas-droidex-v1`; no reset or automatic migration occurs. Keep the same hosting origin and path to retain browser access to existing storage. Export a backup through the information button before moving to another browser or origin. A newly opened local HTML file may use different storage without deleting the original collection.

## Validation

The isolated-browser suite checks all 240 rows and 720 plaques, independent last-need calculations, exact variant tracking, bulk controls, filters, navigation, corrupt saves, retained unknown keys, backup export and mobile widths 320/360/393/428. Installed-app tests cover original 1.2, Christmas Command and accepted Midnight upgrading to the consolidated release at the same origin, with seeded acquisition histories and unrelated caches preserved. Full theme regression and 27 accepted-reference comparisons passed; see the AAR for evidence and limits. This does not claim testing on a real phone or use of the user's actual browser storage.

## Development

Install dependencies with `npm install`; the browser tests expect Chrome. `npm run build` assembles the standalone app from `src/app.html`, `src/source-manifest.json`, editable core/shared/theme modules, `data/game-data.json`, `data/fusion-recipes.json` and `assets/`. It generates root and `release/` app files and a local `midnight-preview/` test output. `npm test` runs build parity, source/asset integrity, theme/browser regressions, all three installed upgrade checks, and historical collection safety. Install with `npm ci` for reproducible dependencies. GitHub Actions selects documentation-only, focused theme, integrated or full validation; production application PRs require full checks. See the [SOG](docs/THEME_DEVELOPMENT_SOG.md#5-proportionate-validation) for manual escalation and staging. `npm run test:equivalence` is an optional historical visual-equivalence test after a build, not a requirement for intentional design changes.

The `baseline/` fixtures are retained for migration tests only. The owner-reviewed historical build files and assets were removed from the active maintenance tree on November 30, 2026; see `docs/SOURCE_DISPOSAL_INVENTORY.json` for the retained record. Original bytes remain recoverable from the pre-disposal Git commit. See [source consolidation](docs/SOURCE_CONSOLIDATION.md) for architecture and closeout.

## Verified in-game: Path 4 / RB36 (2026-11-26)

A player-supplied in-game screenshot verifies the precise **1.19Qa** credit requirement and **NAV-EX, Bal-Core, VECT-ARM** (all **Kyber**). This replaces the formerly unresolved credit cost for Path 4 / RB36 only. The conflicting 1.2Qa community report remains recorded for provenance; other RB36 paths remain unverified. The screenshot also shows the rewards (50B credits, +320% multiplier, +250% EXP, 300 Nova Crystals), which are not yet tracked in the Rebirth data model. Build v1.2.3 updates the in-app badges to display the verified status on this single row. All other paths and requirements remain subject to their prior evidence labels.

## Verified in-game: Path 4 / RB37 (2026-11-27)

Player-supplied in-game photo confirms **2.50Qa** credits (existing app value **2.5Qa**), **SEN-TRI, Opti-Pod, Gunrunner**, all **Kyber**. These values already matched our community-reported Path 4 / RB37 row; DroidAtlas 1.2.4 upgrades only its credits and requirements evidence badges to **Verified in game**. The image also shows 100B credits, +340% multiplier, +250% EXP, +10% offline income, and 300 Nova Crystals as Rebirth rewards, plus an option for 407 Nova Crystals via Super Rebirth. Rewards are evidence notes only because the current app doesn't model them. Droid acquisition state must not be inferred from the screenshot's green checks.

## Verified in game: Path 4 / RB38 (2026-11-27)

The player-supplied screenshot confirms the already recorded **4.500Qa** credits (numerically identical to **4.5Qa**) and three **Kyber** droids: **B1 Heavy, Groundmech, R7**. DroidAtlas 1.2.5 changes their credits and requirements evidence statuses to **Verified in game**, without changing values. The image additionally shows rewards of 250B credits, +360% multiplier, +300% EXP, +15% **Crit Amount**, and 300 Nova Crystals. A separate Super Rebirth button displays 436 Nova Crystals. Reward details are evidence notes only, not integrated into the current planner. Visual green/red indicators reflect the pictured player's state; they must not be used to alter historical Droidex acquisition tracking.

## Verified in game: Path 4 / RB39 (2026-11-27)

The player-supplied screenshot confirms **8.000Qa** credits (numerically the app's **8Qa**) and Kyber variants of **Proto-Roller, B2-RP, Snow Mouse**. DroidAtlas 1.2.6 changes the credits and requirements evidence labels to **Verified in game**, without changing the existing requirements. Screenshot rewards are 500B credits, +380% multiplier, +300% EXP, Offline +60:00 (no further interpretation), and 300 Nova Crystals. The current app records rewards as evidence notes only. The screenshot's ownership checkmarks apply to the pictured player and must not alter Droidex acquisition history.
