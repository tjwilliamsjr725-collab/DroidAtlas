# DroidAtlas — SOP v1.3

**Status:** Owner-directed active-development guidance, November 30, 2026. Current stage: hobby / active development. Formal app-store Day One has not been declared.

## Purpose
Protect the application, its users and the integrity of its data while keeping development enjoyable. This document defines non-negotiable outcomes, not a mandatory sequence of everyday tasks. The [SOG](THEME_DEVELOPMENT_SOG.md) describes our current best-known approach; it is adaptable.

## Non-negotiables
- **Data integrity:** Keep canonical droid, variant, recipe and Rebirth data accurate. Distinguish directly verified in-game evidence, owner-reported in-game verification, community reports and unresolved claims. Never guess, silently promote evidence or discard provenance.
- **User data and security:** Preserve exact historical acquisition entries, independent variants, unknown historical keys, compatibility aliases, preferences and existing backups. Higher variants do not imply lower acquisitions; selling does not clear history. Never clear storage or expose personal data or credentials. Protect export/recovery, corrupt-save safeguards and unrelated caches. Use least-privilege access and trusted inputs; do not embed secrets in source or logs.
- **Product stability:** Protect existing functionality, accessibility and previously accepted designs. Scope changes deliberately; assess cross-theme and shared-component impact. Test proportionately during development and comprehensively before releasing application changes. Report actual test results and limitations, not assumed success.
- **Theme completeness:** Every application skin must include the global Information dialog (General, Settings, Data & Verification), including its controls and appearance selector. Seasonal skins must reuse their approved background artwork and matching actual button/frame material treatments, not merely recolor the dialog. Static Workshop Paint skins reuse the paint framework. Retain shared behavior, accessibility, verification semantics and backup functionality. Confirm this surface in integrated validation before release. Owner-directed December 2, 2026.
- **Source and recovery:** GitHub is authoritative. Keep reproducible editable source, dependencies, assets, tests, evidence, release references and a recoverable rollback point. Generated deployment artifacts must match maintained source. Avoid duplicate sources of truth.
- **Release authority:** The owner authorizes production application releases. Verify the exact candidate and relevant regression, storage and installation-upgrade results before merging; verify live operation afterward. Do not redeploy merely because a session was interrupted. Keep rollback and release evidence.
- **Responsible retention:** Retain authoritative source, evidence, accepted releases/artwork, useful tests, significant decisions, AARs and licensing information. Routine removal of replaced implementation is permitted within approved work after dependency and regression checks; discuss ambiguous or destructive disposal and get owner approval before purging unique or potentially important material. Never sacrifice user data, evidence or recovery for cleanup.
- **Accountability:** Capture significant decisions, exceptions, risks, blockers, and validated checkpoints. Be clear about what is proposed, implemented, tested and released. No artificial gate for obvious in-scope corrections; the owner decides material scope, design tradeoffs and release readiness.

## Operating stages
**Active development (now):** Work conversationally, experiment, use sensible defaults and document meaningful milestones. No compulsory reread of the full history, per-edit paperwork, ritual approval wording, three complete concept renders, or full regression after every cosmetic adjustment. Security, data integrity and production release protections apply now. Keep a detailed formal AAR after each completed build; batch other documentation updates when useful.

**Operational Day One (future):** When the owner explicitly declares the app ready for app-store distribution, review and finalize the SOP, SOG, release/security processes and documentation before establishing strict operational compliance from that date. Do not claim this stage has started merely because the web app is live.

## Change and improvement
The owner and assistant may adapt the method or sequence when a better approach appears. Identify consequential downstream effects and agree whether to incorporate or defer a material change. Routine refinements are delegated; significant changes to data, shared behavior or accepted design require a clear owner decision. Do not treat brainstorming as permission to release. The AAR evaluates experiments and updates guidance when worthwhile, rather than requiring policy edits mid-build.

Previous detailed rules are historical evidence: [v1.2 at the completed production checkpoint](https://github.com/tjwilliamsjr725-collab/DroidAtlas/blob/8917ec62bdb32062092bf0e08da7df54747ba065/docs/THEME_DEVELOPMENT_SOP.md). This revision replaces them as current operating guidance; no historical decisions or evidence are erased.


## Cumulative release safeguard (December 6, 2026)

An approved feature or theme must survive subsequent branches unless explicitly retired by the owner. Check the active integration candidate and all outstanding approvals before branching or promoting; reconcile unmerged approved work. Exact-commit full validation and an approved-capability inventory are mandatory release gates. Do not remove prior regression assertions to pass newer work. See the SOG continuity and component-identification procedure and [integration AAR](INTEGRATION_CONTINUITY_AAR.md).
