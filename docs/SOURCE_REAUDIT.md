# Source re-audit — November 30, 2026

Post-disposal full CI run 46427287877 passed on 37ddf013a52f53ec7a87dbc32aab915c2b43488d; 65 previously approved files absent. Git history preserved. Production main unchanged.

## Confirmed obsolete files (second disposal inventory)

- `tools/extract-approved-source.cjs`: one-time bootstrap, no longer necessary. Removed from active workflow and quarantined.
- `SIDE-PROJECT.md`: outdated operational guidance refers to an already removed build tool. Quarantined; do not lose any still-relevant future scope (Kyber skin and collection-transfer safeguards are preserved in the SOP/project backlog). 

Owner approved this additional disposal inventory on November 30, 2026, 08:27 EST. Both candidates and their temporary inventory were removed from the maintenance tree; original bytes remain recoverable in Git history. See docs/SOURCE_DISPOSAL_INVENTORY.json.

## Active runtime structures, not safe to delete blindly

1. The old hidden Droidex button groups, associated data attributes, and mutation observer are still the functional bridge for new dropdowns. Replace with direct state handlers before deleting markup and obsolete CSS.
2. Rebirth long-text badges, minimum notes, and warning markup are created by core rendering and then transformed by shared transparency. Replace with a direct render path, retaining equivalent accessible verification and data provenance.
3. All 28 Fusion recipe lists appear in HTML and a JS lookup; direct comparison found no mismatch. Both representations are active; canonicalize to one structured data file and regenerate markup rather than remove live recipe data.
4. Several material/seasonal styles contain superseded-looking names and layered overrides. CSS names do not establish dead code. Use full-state coverage and computed-style comparisons before eliminating declarations, especially reduced motion, expanded/closed states, all three themes, and rare variant states.
5. Game data rosterStatus contains old wording about unverified ingredients, now superseded by owner's verification of 28 recipes. Current visible evidence panel already distinguishes verified combinations from unknown rarity/eligibility. Retain original provenance or revise stale metadata in a separately tested runtime cleanup; do not change actual verification classifications without evidence.
6. Storage aliases OPT-R and AXL-POD, unknown historical acquisition keys, backup keys, and old worker fixtures are active compatibility dependencies. Keep them; never clear existing localStorage.
7. The root and release copies are generated deployment artifacts, not stale duplicates. Four baseline files serve real migration tests; research records are permanent evidence.

## New validation safeguards

Read-only CI (no self-modifying workflow), one active build pipeline, locked dependency installation, exact generated-file parity, manifest completeness, every referenced embedded asset hash, absence of all 65 disposed paths, Fusion data consistency, historical storage alias/unknown key/backup/corrupt-save protection and all 720 plaque backgrounds. CI must pass before release. This audit does not claim exhaustive CSS/JS dead-code proof; runtime refactors are outstanding and require separate functional and visual validation.

## Runtime refactor candidate
Direct filter state and direct verification rendering replace the hidden legacy bridges. Fusion cards and lookup now derive from a single 28-row structured dataset. The old fragments and bridge modules were removed as routine refactoring; history remains recoverable. Targeted retired CSS selectors and outdated roster wording were removed; no storage aliases or evidence changed. The accepted production digest remains the immutable visual reference, but the runtime candidate intentionally has a new digest and cache namespace. The full suite adds accepted-build visual geometry/computed-style comparisons and a real Midnight-to-consolidation installed upgrade. Candidate-only artifact staging is guarded by successful tests. No main changes before approval.

Validation run 46430875130 passed source audit, full theme regression, both earlier installed migrations, storage safeguards, and all 27 accepted-reference comparisons. The new Midnight-to-consolidated test timed out awaiting controllerchange. Updated the test to assert the original installation, avoid a reload/update race, poll actual cache and active-controller state, and record worker fetch generations. The migration gate remains mandatory; no release on timeout.
