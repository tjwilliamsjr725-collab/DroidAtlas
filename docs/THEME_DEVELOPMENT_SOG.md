# DroidAtlas — Standard Operating Guide (SOG) v1.0

**Current stage:** Hobby development. This guide records our best-known methods, not the only permissible methods. The [SOP](THEME_DEVELOPMENT_SOP.md) governs security, integrity and release outcomes. Adapt this guide when a better approach is available.

## 1. Shared vocabulary and component map

| Area | Components |
|---|---|
| Global | Background; application header/title card; navigation tabs; footer; Information dialog (General, Settings, Data & Verification); atmospheric effects |
| Rebirth Planner | Cycle buttons; Rebirth selector; Hero card (credits and verification); requirement cards; minimum-variant plaques; reported-last-need badges |
| Fusion Recipes | Title/Hero card; rarity group headings; recipe cards; result name; rarity badge; ingredient fields; artwork field |
| Droidex | Title/Hero card; collection counter; filter card (search, Class/Rarity/Type, Missing only, artwork field); individual droid/display cards; bulk controls; variant buttons; expandable Kyber selector; acquired-state materials |

These names are a common language, not fixed UI class names. Reusable components should have shared geometry and live controls, with theme-owned surfaces, textures, artwork and effects. See [Fusion](SHARED_FUSION_CARD_STANDARD.md) and [Droidex filter](SHARED_DROIDEX_FILTER_STANDARD.md) reference patterns.

## 2. Default theme workflow

1. Discuss theme identity, inspiration and atmosphere conversationally.
2. Present/refine/agree on a design scheme outline: palette, materials, motifs, artwork, lighting and motion. Generate concept images only when they clarify an artistic question. Do not invent app content or redesign controls in a concept.
3. Create a new theme from the current production **Default** baseline (seasonal themes disabled); apply the outline color scheme to a working copy, never overwrite the real Default skin.
4. Present/refine/approve the background; then global title/header and navigation tabs.
5. Present/refine/approve Rebirth buttons and Hero card; then requirement cards and their plaques.
6. Move to Fusion: title card, then recipe cards and associated artwork. Move to Droidex: Hero card, filter card, droid cards and variant controls. Apply the same incremental pattern.
7. Review global effects and overall consistency, including the Information dialog (General, Settings, Data & Verification). Seasonal skins must reuse the actual approved global background artwork and existing theme-specific button, rail and frame treatments, with localized contrast behind live content. A palette-only recolor is insufficient for a seasonal skin. Match its shell, active/inactive tabs, close and backup buttons, dropdowns, links, focus and dividers. Keep it a shared functional dialog, not a fourth independently designed environment; preserve verification colors and scrolling. Adjust sequence if the work benefits from an alternative approach.
8. Review integrated application, release candidate, owner approval, deployment/live check and detailed AAR.

Use approvals at meaningful decisions, not every retry. An accepted visual reference is a useful target; revisit it if the owner wants a better result. A theme may reveal shared UX or architecture opportunities. Keep shared behavior independent of seasonal CSS.

## 3. Chat vs. GitHub

| Chat | GitHub |
|---|---|
| Discuss ideas, agree on design direction and scope, generate or refine art, evaluate functional previews, discuss significant tradeoffs, approve releases, conduct AAR | Maintain source/assets, build actual previews, run automated checks, track commits, persist significant decisions/current checkpoint, retain release evidence and rollback, maintain docs/backlog |

Start by inspecting the relevant current source and concise checkpoint, not reading the entire historical log for a small edit. Use the real live controls and source as the functional reference. Prefer one coherent preview/commit for related changes. When artwork is accepted, reuse the actual approved transparent asset where practical; don't repeatedly approximate it. Preserve useful signature details and check alpha, contrast, cropping, image size and real browser appearance. Use CSS for responsive frames/materials, HTML/JS for live data/controls. Avoid artwork-generated text in place of live UI. Use the repo build or a staging preview rather than repeated full ZIP transfers; supply a package when useful.

### Hero artwork and subordinate-card standards (owner clarified December 2, 2026)

Full-card environmental artwork is the default **only for Hero cards**. Compose the scene around existing live information and controls, using quiet text-safe areas, responsive cropping that preserves important visual elements, and localized contrast gradients or subtle shadows as needed. Keep original artwork and live text independent.

Subordinate cards (Rebirth requirement cards, Fusion recipe cards, Droidex search/filter and individual droid cards) retain their established component-specific layout and artwork standards. Use themed materials, borders, textures, plaques and localized decorative artwork where appropriate. Do not require full-card environmental backgrounds or turn subordinate cards into miniature Hero cards. Preserve existing shared Fusion and Droidex filter artwork fields, variant identities and semantic indicators.

For all cards, do not bake labels, values, badges or controls into artwork. Preserve tap targets, semantic verification colors, acquisition states, legibility and responsive behavior. Inspect actual app at mobile and desktop widths. Artwork approval and placement approval are distinct. Apply prospectively; retain previously approved cards unless deliberately refined with owner approval. This supersedes the broader December 1 artwork standard; functional/data integrity remains mandatory.

## 4. Scope and flexibility

Ask: What component changes? What else depends on it? Does this affect user data, shared behavior, earlier themes or an accepted design? Is there a quicker/safer approach?

- **Local/routine:** Make the change, check the relevant component and continue. Correct obvious defects, rejected renders and test failures without asking permission to retry.
- **Shared/material:** Explain the impact in plain language, agree whether to include it now or defer, and test affected themes/functions. Distinguish necessary, beneficial and discretionary scope expansion. Both owner and assistant may introduce scope creep.
- **Deferred:** Add a short idea to the [refinement backlog](THEME_REFINEMENT_BACKLOG.md) with theme/component and rationale. A suggestion is not implementation or release approval.
- **Experiment:** Freestyle within safe scope. Compare the result with our known method, keep what works, revert what does not. Capture reusable findings in the AAR, not a new policy on every iteration.

### Preview startup theme (owner-directed December 4, 2026)

Set `droidatlas.previewTheme` in `package.json` to the registered theme under active development. The Vercel preview build injects that theme as its startup selection; every fresh load opens the active work directly, regardless of prior saved preferences. The owner can switch themes for comparison without overwriting saved preferences. Production and ordinary local/CI builds do not inject the preview override and retain normal preference behavior. Verify the preview opens the correct theme and provide the exact deployment link. Update the configured ID at the start of subsequent theme work.

### Appearance list order

Default first, then the basic colors, then material themes in ascending in-game rarity, then seasonal themes in calendar order beginning with New Year. Do not reorder saved identifiers or change existing preferences. Add new materials at their confirmed rarity position; use calendar date for future seasonal themes. Owner direction December 2, 2026, 21:44 EST.

### Workshop Paint workflow

For static palette-based paints, use the reusable Default-derived material framework and the in-game paint name; approve the palette rather than individual cards. Apply the palette across all tabs and the Information dialog. Batch related paints into a release and use one integrated preview/full regression and AAR when appropriate. Specialized materials can receive their own artistic pass. No new environmental motion for basic color paints.

## 5. Proportionate validation

| Level | When | Evidence |
|---|---|---|
| Documentation | Markdown-only changes | Check changed paths, nonempty documents and relative links |
| Focused | Routine isolated refinement | Relevant actual-browser preview and targeted behavior/layout checks; no unrelated full run by default |
| Integrated | Shared changes or meaningful theme milestone | Test affected components/themes, responsive layouts, accessibility, interactions, isolation and relevant data/storage checks |
| Release | Before production application changes | Full regression on exact candidate, generated-artifact parity, canonical data and historical collection safety, navigation/theme persistence, applicable worker/cache migrations/offline, visual review and rollback reference |

Run `npm ci` for reproducible dependencies, `npm run build` for standalone generation and `npm test` for the full suite. CI chooses a conservative scope from changed paths: Markdown only, a single seasonal theme (focused), shared/default/multiple theme modules (integrated), or core/data/assets/build/tests/workflow/unknown paths and production application changes (full). Independent suites run in parallel. Newer development runs may supersede older ones; each result describes its actual tested commit and scope. Use Actions → DroidAtlas validation → Run workflow to escalate to integrated/full or run historical equivalence for a behavior-preserving refactor; never use historical pixel/style equality to reject an intentional new design. Full validation and explicit owner release approval remain mandatory for application releases. Use the optional stage-generated input on a non-main branch to stage exact validated deployment files; revalidate the PR before merge. Check live behavior after deployment. Documentation-only changes need content/link review and proof application files are untouched, not browser regressions solely for text edits. The classifier is path-based, not a proof of component isolation; escalate when shared dependencies or risks are discovered.

## 6. Communication and checkpoint

Use concise statuses: **Working** (actively implementing), **Waiting on GitHub** (CI executing independently), **Troubleshooting** (failed check under investigation), **Blocked** (cannot proceed), **Approval required** (specific owner decision). Link the run/PR when relevant. Never imply work continues between chats unless an independent workflow or configured automation actually does. Explain failure/limits and next action; don't repeatedly ask for routine permission. For significant milestones or handoffs, save branch/commit, latest accepted component, next action, outstanding issues and release status. Short requests need no administrative ceremony.

## 7. Closeout and AAR

After each completed build, conduct a detailed, accessible AAR, even during hobby development. Record intended vs actual outcomes, scope evolution (both participants), sustain/improve, technical/data/security results, collaboration, lessons, agreed corrective actions and deferred ideas. Verify live release, preserve approved evidence and recovery, update changelog/important decisions, and review obsolete artifacts. Keep permanent history and meaningful learning; dispose of routine replaced artifacts when safe and within authority. Escalate uncertain deletion; record any outstanding exceptions without blocking unrelated work unnecessarily. Index completed AARs in [documentation home](README.md).

## 8. Project plan

A short living checkpoint for an individual build is enough: objective, theme/working branch, agreed scheme, components/current focus, significant decisions or changes, next step, test status and deferred ideas. Use a single project log or small plan instead of creating overlapping documents. No formal project charter or per-edit change requests during the hobby stage.

### Independent card frames and branding (owner directive December 6, 2026)

All card borders/frames must be independent reusable UI objects or transparent frame assets, never baked into the card's environmental artwork or material background. Keep frame, interior artwork/texture, branding medallion and live content as separately addressable layers. Logos, medallions and corner ornaments must retain their intrinsic aspect ratios at every card size; use nine-slice frames, separate ornaments or equivalent responsive CSS, never nonuniformly stretch a logo with a card. Provide sufficient padding for ornaments and verify short/tall cards, mobile/desktop widths and text wrapping. Apply to every future theme and card refinement. Migrate existing baked-in frames without changing approved appearance; include remaining legacy Beskar hero source separation in the pending combined release. The requirement-card crest correction is approved as a visual reference; actual deployment must be verified separately.


## Approved capability continuity and component identification — December 6, 2026

- Maintain one cumulative integration candidate. Before branching or resuming, reconcile main, active candidate, outstanding approved branch heads, exact commit approvals, staged artifacts and actual production promotion. If an approved release is not yet in main, integrate its source/assets/tests without rolling back newer game data. Use branch update leases. Never equate owner approval, preview deployment, successful CI or staging with production promotion.
- Maintain a release ledger with feature/theme, accepted commit, integrated candidate, CI run, staged artifact, production commit and live review status. Every approval must be present, explicitly deferred by owner, or blocked with explanation. Check the ledger at session start and before each release; do not close an approval until live promotion is verified.
- Preserve a machine-checked minimum inventory of approved themes and shared functions. Run source audit plus all-theme browser checks at 320/393/1024 widths; new work adds coverage, not replaces previously approved coverage. Restore original tests with implementation. Removal requires explicit owner decision. Verify actual artwork, motion, filter choices, counts, recipe order, migrations and acquisition history.
- Restate each material edit as tab + canonical component + action (Fusion / rarity filter / restyle). Interpret synonyms and typos naturally. If multiple plausible targets remain and a mistaken choice matters, identify the ambiguity and ask one focused question before modifying. The owner need not memorize CSS names. Show the actual affected component in the preview.
- After changes inspect branch head/diff, check capability inventory, report exact-commit CI and Vercel separately. Before release require cumulative inventory, exact-commit full regression, staging, PR validation, explicit release authorization and live review. Failed tests block production. Record significant failures and lessons in AAR.

### Component vocabulary

| Tab | Canonical component | Common aliases |
|---|---|---|
| RBP | Living Waters hero; cycle selector; rebirth-level dropdown; requirement cards; Previous/Next buttons | top/title card; path; level filter; lower/subordinate cards; arrows |
| Fusion | Forge hero; rarity filter below hero; recipe cards; ingredient pills | title card; filter/dropdown; subordinate cards; ingredient bubbles |
| Droidex | Armory hero; search/filter card (search, class, rarity, type, Missing only); droid cards; variant buttons | title; search card/filter; collection cards; plaques |
| All tabs | independent frame; crest/medallion; interior material/artwork; live content | border/boarder; logo; texture/background; text |


### Canonical mascot reference (mandatory, owner-directed December 6, 2026)

Before any new Atlas depiction, retrieve [AT145 canonical reference](branding/AT145_CANON.md) and the actual reference image. Use the approved geometry, not a previous theme render; costume and lighting may change, identity may not. If source artwork cannot be supplied to the generation workflow, stop rather than invent a substitute. Compare all new art against canonical head/upper body and the separate logo standard before review. Scene approval never redefines Atlas. Preserve the explicit unapproved lower-body boundary.
