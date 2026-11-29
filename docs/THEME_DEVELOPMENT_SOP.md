# DroidAtlas Theme Development SOP v1.2

Status: Owner approved v1.2, 2026-11-28 21:37 EST; supersedes v1.1. Phase 1b gate clarified by owner approval at 21:48 EST.
Scope: All future theme development, beginning with New Year's.

## Governing rules
- GitHub is the source of truth; chat is a workspace, not the repository.
- Preserve production game data, historical exact-variant Droidex acquisitions, core functionality and all previously approved themes.
- Neither owner nor assistant may silently deviate from the current phase or approved scope. Identify the deviation, applicable SOP requirement, risks, recommended phase, and obtain explicit owner approval before implementation. Record approved exceptions, rationale, affected files, retest requirements and approval date. Brainstorming does not constitute implementation approval.
- Record the current phase, branch, exact commit, approved section references, open work and next action in a persistent development log. On session interruption, verify these against GitHub before resuming. Never substitute an earlier preview.
- Commit each completed iteration before delivering its preview. Preview from the committed source; record the commit and preserve a downloadable ZIP when needed.
- A section approved by the owner is locked. Any change to it requires explicit approval and renewed visual and functional checks.
- No production push without final owner approval and verified build/test results.

- Phrase every formal approval gate as a specific yes/no question beginning with “Do you approve…?” A clear Yes authorizes only the stated scope; No withholds approval. Record the decision and scope. Never treat silence, brainstorming, or ambiguous remarks as approval.

## Phase gates
0. Preparation: branch from current main, record base commit, preserve existing themes, establish requirements and development log.
1a. Theme identity: agree title, colors and basic vibe; obtain approval.
1b. Concept rendering: create best-case artistic renderings for all three tabs (Rebirth Planner, Fusion Recipes and Droidex), each directly from its real current Default theme layout and content. Obtain explicit owner approval for each rendering and review overall visual consistency before beginning Phase 2a. Avoid unnecessary concept iterations; detailed refinement occurs in functional previews.
2. Implementation: 2a Rebirth Planner — make a basic overlay matching the approved render, then refine in functional previews; 2b Fusion; 2c Droidex; 2d global effects. For each iteration: implement, commit, test, preview, owner approval and lock. Save visual references for approved sections.
3. Integrated QA: compare each tab with its approved references; test animations, theme isolation, switching and preference persistence, game data, exact-variant historical acquisition tracking, navigation, mobile layout/performance and JS errors. Record results and limits; do not claim unperformed tests.
4. Final inspection: remove development controls/testing labels, preserve all approved visuals. Present user-facing release candidate. Archive approved package, screenshots, checksum and approval record before deployment. Verify recoverability.
5. Production: use pull request, inspect actual CI build and regression results, merge after approval, verify main and public deployment. If interrupted, inspect branch, commits, PR and deployment before retrying. Do not push again if merge succeeded. Preserve rollback reference.
6. Closeout: independent user testing, release documentation, archive, short AAR and mandatory release sanitation under the policy below.

## Christmas Command AAR
Sustain: concept art, section-by-section iteration, functional mobile previews, isolated styling, explicit approval gates and independent user verification.
Improve: prevent stale baselines and session-dependent state, add visual regression checks, verify deployment status before retries, prefer staging preview over repeatedly transferring full builds. The root cause of prior session interruptions was not established.


## Data retention and configuration management policy
Owner approved 2026-11-28 (EST).

### Permanent retention
Retain authoritative production source, approved theme assets, production release packages, verified game data and evidence, SOPs and policies, changelogs, approval records, regression tests, AARs, and licensing/attribution records. Preserve rollback capability and integrity/recoverability of archives.

### Temporary retention and disposal
Review intermediate previews, rejected concept art, superseded test packages, temporary diagnostics, duplicate assets, abandoned implementations, temporary test screenshots and completed development branches at release closeout. Retain any item required for dependencies, reusable tooling, documented findings, evidence, or recovery. Otherwise propose disposal. Completed branches may be removed only after merge and retention verification. Deletion of active files does not erase Git history.

### Data protection
Classify product data (droids, variants, recipes, rebirth requirements), user data (historical exact-variant acquisitions, preferences and personal app state), development data (source, tests and working assets), and release data (approved builds, documentation and supporting evidence). Cleanup must not destroy user data, verified evidence, or rollback capability.

### Mandatory Phase 6 sanitation gate
1. Verify production deployment.
2. Archive the approved release and verify integrity and recoverability.
3. Preserve rollback capability.
4. Update documentation and changelogs; complete AAR.
5. Inventory temporary artifacts across accessible storage and check dependencies.
6. Present explicit retain/purge inventory, including reasons and blockers. Ask “Do you approve this disposal inventory?”
7. Purge only the explicitly approved items.
8. Verify and document cleanliness and exceptions.

Retain what is authoritative, operationally necessary, reusable or historically significant. Discard what is redundant, superseded or serves no documented purpose. Prevent technical debt rather than accumulating it.

### Proposed repository target structure
src/, data/, themes/, assets/, tests/, tools/, docs/, release/. This is a target, not authorization to restructure the existing repository.

### Immediate application
Conduct the approved Christmas Command sanitation audit before Phase 0 of New Year's. The audit is authorized; deletion requires separate owner approval of the disposal inventory.

## Default-theme baseline rule (owner approved 2026-11-28 EST)
All new theme visual concepts and implementations must start from the current production default theme, with every seasonal or alternative theme disabled. Never use an existing non-default theme as the visual or styling baseline for a new theme. Preserve actual app layout, controls, content and data; theme design is a skin, not a redesign. Reference approved shared infrastructure only where it does not inherit another theme's appearance.

## Cross-theme improvements during development (owner direction, 2026-11-29 EST)
The owner is comfortable with responsible shared improvements discovered mid-build, including improvements that benefit multiple existing and future themes. Treat the opportunity as a shared architecture or UX improvement rather than duplicating a theme-specific workaround. This direction does not waive scope/lock approval, regression testing, archival, rollback, or release gates above. Define the shared change and affected themes, record the rationale and approval, isolate structural changes from theme skins, preserve data and user state, retest all affected themes, and resume the interrupted phase from its documented checkpoint. Avoid unnecessary reapproval for routine refinements within an explicitly approved scope. No production deployment without final approval.

## Delegated execution and routine correction (owner direction, 2026-11-29 01:48 EST)
Within explicitly approved scope, the assistant is authorized to identify and resolve obvious defects, failed artwork renders, asset extraction issues, routine implementation problems, and test failures without interrupting the owner for permission to retry or correct them. Do not present rejected intermediate work as an approval gate or ask the owner to say proceed when a clear corrective path exists. Continue through the normal implement, commit, test, inspect, and preview cycle; document consequential corrections and any residual limitations. Escalate genuine ambiguity, unresolved blockers, material design tradeoffs, data uncertainty, changes outside approved scope or to locked elements, and formal phase/release/disposal approvals. This delegation does not waive existing scope, lock, QA, rollback, or production gates.


## Owner-approved development efficiency amendment — 2026-11-29 EST
Batch related changes into one coherent commit per meaningful iteration. Use focused CI during routine refinements where scope is isolated; currently the supported focused suite is Droidex (commit trailer [focus:droidex] or manual scope droidex), otherwise run full. Every formal lock, cross-theme shared structural approval gate, integrated QA and release candidate requires a successful full regression run on the exact proposed commit, actual browser screenshots, and verified archive; a focused result is never sufficient. Full is the default; preview artifacts explicitly state tested commit and scope. Cache npm downloads, reuse the hosted runner's installed Chrome with installation fallback, and automatically cancel superseded branch runs. Watch shared source, data, dependency, test, tool, theme and workflow paths so fixes trigger validation. Check CI at meaningful milestones rather than repeated rapid polling; if CI is not complete during the active session, state the exact pending checkpoint and never claim success. Archive authoritative approvals and validated packages, avoid redundant intermediate transfers, retain rollback and sanitation rules. No changes to lock scope, production authorization or data integrity requirements.
