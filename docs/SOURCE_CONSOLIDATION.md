# Source architecture consolidation — November 30, 2026

**Historical record; complete.** See final closeout below for current status.

Owner authorized maintenance and stale-file cleanup after live production acceptance. Production remains untouched; rollback e0f3d31d3a863dea1c00d101dab97e87105418c0. Approved HTML SHA256 bc5652cb3e6e2ec7dd8be3bcba1499b6dd6213958f8beb3a7c98bb75457f46e0.

Initial mechanical extraction preserves byte order and runtime behavior: editable core/shared/theme CSS and JS, canonical game-data JSON, Fusion markup and binary image assets, assembled by one build script. Generated standalone files remain deployable at the original URL. Historical build chains are quarantined, not executed. Existing original 1.2 and Christmas baselines remain active migration fixtures, not a build input. The review folder is never an active dependency. Keep provenance, rollback records and historical evidence; manual deletion only after inventory approval.

This first milestone is intentionally lossless. Do not infer that legacy CSS selectors, IDs, data attributes, storage keys, or provenance fields are unused merely from their names. A second dependency/coverage audit must classify each questionable runtime item; only remove it with behavior and visual regression evidence. Do not purge user history or verified game data. Future work: port remaining corrupt-save and plaque assertions, consolidate redundant runtime overrides and stale naming, and complete closeout inventory approval. No production merge until owner accepts maintenance candidate and final CI.

### Rebirth test compatibility correction
The earlier upgrade suite expected the old long-text verification badges. Current approved UI uses `data-verify-state` and accessible verification labels; the canonical JSON and visible chip state must both be verified for Path 4 / RB36–39. No product data was changed. The extracted source is committed to the isolated maintenance branch after exact-byte parity; browser QA remains an independent gate, and a failed suite must never authorize production merge.

### Owner-approved disposal — November 30, 2026, 08:18 EST
Owner reviewed the quarantine folder and authorized deletion. Full suite passed on the extracted tree (run 46426648874; validated commit a737ab60c1178f1d755efe98484cced8a9a2f17b), including both installed-app migrations, theme regressions, collection export, and 720 last-need results. Remove only the 65 tracked files under `review-before-deletion/`; retain the inventory in `docs/SOURCE_DISPOSAL_INVENTORY.json`, all active source and assets, migration fixtures, current production and Git history. Rollback for disposed paths: a737ab60c1178f1d755efe98484cced8a9a2f17b. A fresh CI run validates the deletion. No production merge is authorized by disposal alone.

### Second audit
See `docs/SOURCE_REAUDIT.md`. The post-disposal run passed. The bootstrap workflow has been replaced by read-only validation and new audit/storage safeguards. The owner approved the second disposal inventory at 08:27 EST on November 30, 2026; both candidates and temporary inventory were removed. See the permanent disposal record.

Runtime refactor: direct filter/verification controls; canonical Fusion recipes; retire obsolete markup and targeted CSS. New cache namespace forces a safe upgrade. Compare candidate against accepted production commit e0f3d31. Final validation and release approval pending.


## Final closeout — November 30, 2026
Full maintenance run 46433678004 and PR run 46436607198 passed, including all 27 visual parity comparisons and the installed Midnight-to-consolidated upgrade. Owner approved deployment at 09:13 EST. PR #15 merged into main at 8917ec62bdb32062092bf0e08da7df54747ba065; owner passed live review at 09:23 EST. Root/release files matched generated output, and no quarantine remained. Rollback e0f3d31d3a863dea1c00d101dab97e87105418c0; candidate a94a0771b919bcec6c2d91c87bc20d15d012aa5e; HTML SHA256 657637da8f8ef37284653699516f07c77f16bff4f3763d3d8e15c4d7c48620f6. See [AAR](MIDNIGHT_CELEBRATION_AAR.md) for archive references, results and limitations. Earlier pending statements above describe history, not current instructions. CI staged generated artifacts only on maintenance after successful checks; current workflow still contains that guarded write step, not a purely read-only pipeline. No application changes in documentation review.
