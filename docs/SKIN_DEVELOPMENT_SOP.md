# DroidAtlas Skin Development SOP

**SOP ID:** DA-DESIGN-001  
**Version:** 1.2 (workflow reliability revision approved November 28, 2026)  
**Status:** Approved working process; refine with experience.  
**Owner:** DroidAtlas project owner  
**Applies to:** All future full skins, event/seasonal themes, and visual refinements.  
**Reference project:** Christmas Command (see issue #11).

## 1. Purpose

Make skin creation fast, repeatable, and easy to review. The assistant handles the analysis, implementation, packaging, documentation and release hygiene; the owner provides creative direction, reviews actual phone previews, and explicitly approves changes. Do not require the owner to write CSS, provide unnecessary technical details, or repeat settled preferences.

**Working rhythm:** **Phase 1 full-theme concept and approval → Phase 2a Rebirth refinement and approval → Phase 2b Fusion refinement and approval → Phase 2c Droidex refinement and approval → Phase 3 cohesion and final approval → production testing and release.**

## 2. Roles and responsibilities

### Assistant — implementation lead
1. Collect existing project context and approved design decisions.
2. Translate broad feedback into specific visual tasks and bounded revision passes.
3. Propose sensible defaults and prioritize changes, asking only questions necessary to avoid a wrong or irreversible decision.
4. Implement the complete preview, including real assets where appropriate, while protecting branding and the working app.
5. Supply an easy-to-open phone preview (single-file HTML packaged in a ZIP when that works best).
6. Verify the preview to the extent tooling permits; state exactly what was/was not rendered or tested.
7. Summarize changes, request a focused owner review, and maintain a structured feedback log.
8. Keep separate development branches and test before eventual merge. Do not publish from an unapproved preview.

### Owner — creative director and approval authority
1. State desired theme, atmosphere and any distinctive references.
2. Review the actual preview on the phone rather than needing to interpret code.
3. Provide conversational feedback, screenshots, and explicit approvals/rejections.
4. Say when feedback collection is complete and the next revision can be applied.
5. Approve the final design and production release.

The assistant does the operational work; the owner is never expected to perform build, test, integration or release management to express design preferences.

## 3. Immutable project rules

- **DroidAtlas logo is permanent branding:** keep exact original logo artwork, colors, lettering, proportions, position and overlays. No seasonal effect, recolor, ornament, hat, snow, mask, or substitution may affect the logo. Only the surrounding header can be themed.
- **Default theme:** the existing Denver Broncos-inspired orange-and-blue DroidAtlas interface. Keep its appearance intact; never call it Kyber Crystal.
- **Kyber Crystal** is a separate future skin: actual faceted green crystal and chrome frames, not generic neon-green HUD styling.
- Preserve the app's live data and behavior: Rebirth planner, Fusion recipes and their verification provenance, Droidex exact historical variant acquisition, collection export, status/rarity meanings, accessibility, responsive layouts, and existing localStorage keys.
- Theme changes must not mark variants acquired, interpret screenshot checkmarks as ownership, or erase existing collections.
- Release data changes and skin changes on isolated branches. Do not modify or merge the live application without the release approval and passing checks.

## 4. Skin kickoff — creative brief

Capture only information necessary for a useful first preview:
- Theme name and purpose (season/event/fantasy/other).
- Overall aesthetic, atmosphere and material language.
- Section-specific identities (different environments if beneficial).
- Decorations, lighting, textures and motion direction.
- Approved references; explicit restrictions or branding exceptions (the logo is **never** an exception).
- Primary device and preview format (Android local HTML ZIP by default if the owner has been using it).
- Priority: what would most improve the current iteration.

Use the owner's supplied choices. Propose the remaining creative details rather than sending a long questionnaire. Record approvals as **Locked**, unapproved elements as **Open**, unresolved data as **Unknown**.

## 5. Design lock and environment strategy

Before implementation, write a compact specification covering:
1. Global atmosphere: composition, palette, materials, lighting, and texture.
2. Header frame around the unchanged branded logo.
3. Navigation and shared controls.
4. Rebirth, Fusion and Droidex separately, where appropriate.
5. Micro-detail, depth and motion principles.
6. Immutable technical and brand guardrails.
7. Scope explicitly excluded from this revision.

Design each environment as a coherent physical space, not as generic flat recolored rectangles. Decorations should be integrated into frames and surfaces, not simply pasted over text. Preserve readable contrast, functional color meaning and touch usability.

## 6. Prototype and preview delivery

- Keep experimental work isolated from the Default theme and production branch.
- Generate a phone-viewable preview with the whole interface and relevant example content, not merely a static illustration of what it could look like.
- Preserve existing DroidAtlas logo markup/assets unchanged.
- Prefer **single-file HTML in a ZIP** for user phone review; this avoids Android treating linked .html as visible source code. Supply clear extract/open instructions.
- Present a concise changelog grouped by section and say which features are mocked, unsupported, or untested.
- Don't claim browser rendering, device testing, tests or deployment unless they actually occurred.
- Unless requested, don't clutter the preview with debugging panels or unnecessary explanatory blocks; keep settings accessible but out of core content.

## 7. Feedback capture — no surprise changes

For each user note, log:
- Section / UI component.
- What is liked and **must stay**.
- What is wrong or missing.
- The proposed adjustment.
- Status: **Recorded**, **Approved**, **Rejected**, **Deferred**, or **Implemented**.
- Whether the owner said **“note only / do not change yet.”**

**Critical:** “Make note,” “don't change yet,” or similar means **do not implement** until the owner gives a go-ahead. Accumulate feedback across screenshots; do not force a new preview or version for each note. Briefly summarize the growing log without losing prior approvals.

## 8. Mandatory phase structure and section review gates

**Owner-approved November 28, 2026:** use a full-theme concept first, then work **one app section at a time** instead of repeatedly redesigning all three. The prior five-pass framework (structure, materials, lighting, depth, cohesion) is a *toolkit within each focused phase*, not five whole-app passes.

### Phase 1 — Whole-theme basic concept render

1. Establish the overall atmosphere, palettes, material language, branding guardrails and the distinct identities of Rebirth, Fusion and Droidex.
2. Build a **working whole-app phone preview** that makes the proposed skin recognizable, with functional theme switching.
3. Review broad visual direction and capture feedback on all three tabs.
4. Improve the full-theme concept only until the owner says the **overall concept is approved**.
5. Record approved components and notes for section work; do **not** confuse Phase 1 approval with final-release approval.

**Gate 1:** owner approves the whole-theme concept and authorizes section-focused refinement.

### Phase 2 — Section-by-section realism and design refinement

Use the same practical refinement tools for each section: **structure/readability → realistic materials → integrated lighting → depth/micro-detail**. Iterate on the current section until the owner explicitly approves its appearance. **Freeze approved sections** while refining the next one, apart from minor needed compatibility fixes disclosed for review.

#### Phase 2a — RBP (Rebirth Planner)

- Focus exclusively on Rebirth, its cards/requirements, navigation as relevant, background environment and distinct lighting.
- Create a believable physical material and decoration strategy for this skin (e.g. frosted windows, outdoor greenery and strung lights in Christmas Command).
- Preserve all data labels, badges, semantic variant colors, readability and functioning controls.
- Iterate visually with standalone phone ZIP previews and feedback notes until Rebirth is **approved and locked**.

**Gate 2a:** explicit Rebirth approval; proceed to 2b.

#### Phase 2b — Fusion

- Refine Fusion intro, recipe cards, ingredient chips and relevant background/lighting as one coherent environment.
- Improve real-world material texture and structural realism (e.g. fabricated workshop panels and inset LEDs for Christmas Command), preserving accurate recipes and verification labels.
- Do not silently change locked Rebirth or Default appearance.

**Gate 2b:** explicit Fusion approval; proceed to 2c.

#### Phase 2c — Droidex

- Refine Droidex header, filters, collection cards and environmental detail.
- Expect large scrolling lists: prioritize subtlety, clarity, readable historical acquisition indicators and low visual repetition.
- Preserve original collection keys and exact variant semantics; do not change locked Rebirth or Fusion.

**Gate 2c:** explicit Droidex approval; proceed to Phase 3.

### Phase 3 — Whole-theme cohesion and final approval

1. Review the three individually approved sections together in the same phone preview.
2. Normalize any inconsistency in depth, quality, spacing, material fidelity, motion and navigation without unnecessarily reopening locked designs.
3. Confirm unchanged DroidAtlas logo, unchanged original Default theme, usability, performance and visual consistency.
4. Obtain explicit final skin design approval. Only then begin full pre-release regression testing and the separate production integration process in Section 11.

**Gate 3:** explicit owner approval to prepare release.

### Operating rules

- At each gate, the assistant handles planning, build, packaging, changelog and feedback organization; the owner reviews the preview and approves or requests revisions.
- If the owner says **note only**, capture feedback but do not change the preview until authorized.
- Do not require a new branch, PR, app version or full regression run for every *visual review*; preserve one continuous approved workstream and reserve extensive production tests for integration. Still perform proportionate syntax/asset checks of each preview and report their limits.
- Do not accidentally regress a locked section while advancing another. If a cross-cutting component must change, flag it clearly before requesting reapproval.
- All stages preserve the brand/logo, Default, app data and user collection history.

## 9. Standard iteration handoff format

Each review package should have:
1. **Revision and pass name** (e.g. Christmas Command — Polish Pass 1).
2. **What changed**, by Rebirth/Fusion/Droidex/shared UI.
3. **What stayed locked** (logo, Default, data and accepted details).
4. **Phone preview ZIP**, with how to open it.
5. **Review focus:** only 3–5 targeted things to judge; owner may simply say “approve,” “revise X,” or “revert Y.”
6. **Feedback status:** recorded notes, applied fixes, pending questions.
7. **Verification status:** what was checked, what couldn't be checked, and whether this is preview-only.

Owner feedback is sufficient; do not require formal signoff forms or repeated explanations.

## 10. Visual acceptance criteria

- A user can identify the theme immediately without relying on a changed color palette alone.
- Surface materials and light sources look intentional, layered and specific to each environment.
- Large repeated areas (especially long Droidex lists) remain readable and not visually exhausting.
- Status, rarity, variant and acquired/unacquired meanings remain clear.
- Default and logo remain unchanged, both visually and semantically.
- Mobile screens don't overflow or obscure controls; decorative layers never block interactions.
- Motion, if any, is restrained and honors reduced-motion preferences.
- Do not regress previously approved visuals to fix unrelated components.

## 11. Production integration (only after design approval)

1. Keep source assets, CSS and theme metadata in their own versioned theme package on a development branch. Preserve reproducibility and source ownership.
2. Reconcile the theme branch against the latest core-data release, rather than overwriting data changes (e.g., Fusion IGV or Rebirth verification backlog).
3. Run full project build, baseline and app regression tests; specifically verify Droidex acquisition persistence, offline service-worker upgrades, collection export, and mobile display.
4. Confirm logo asset/markup unchanged and review the Default theme for unintended visual differences.
5. Open/update a PR with evidence and owner-approved design scope; get approval before merging.
6. Publish one coordinated version, verify actual GitHub Pages deployment, and document the change.
7. Do not repeatedly publish core versions during preview iterations.

**A local HTML preview is not a production deployment.** The live app stays unchanged until this sequence is completed.

## 12. Living process improvement

After each skin, note what created friction: unclear feedback, preview opening steps, repetitive testing, long setup, excess review questions, asset extraction, or build/deploy churn. Propose specific SOP refinements for owner approval; bump the SOP version and record the reason. Do not silently change the SOP or an approved design standard.

## 13. Christmas Command reference baseline

**Approved November 28, 2026**, issue #11 (Phase 1 concept complete; Phase 2a active):
- Rebirth = **Winter Wonderland**: convincing snow/ice, classic outdoor colored Christmas bulbs.
- Fusion = **North Pole Workshop**: engineered fabrication panels and integrated modern LED lighting.
- Droidex = **Christmas Collection Archive**: clean green/red gradient, stronger lower-card borders and restrained warm indoor string lights; avoid repetitive frost across the long roster.
- Preserve candy-cane nav surround; use opaque readable nav buttons.
- Logo completely unchanged; Default unchanged.
- Current owner preference: move from PowerPoint-like gradients to physically convincing materials, integrated lighting and layered depth.
- Group notes until the owner says to implement, then produce phone preview and receive approval before production merge.

This example defines the initial reference for the *method*, not a mandated Christmas aesthetic for future skins.

## SOP revision history

- **v1.0 — 2026-11-28:** First reusable skin development and review SOP; five flexible full-theme polish passes.
- **v1.1 — 2026-11-28:** Owner explicitly replaced broad whole-app polish passes with **Phase 1 whole-theme concept → Phase 2a Rebirth → Phase 2b Fusion → Phase 2c Droidex → Phase 3 cohesion**, including explicit approval gates and section freeze rules.

## 14. Workflow reliability: stop, diagnose, restore

**Owner directive, November 28, 2026:** If the most reliable or efficient established process breaks, **pause the affected work and troubleshoot the break before driving ahead with a less efficient or less reliable substitute**. Do not repeatedly ship guesses, uninspected previews, or unverified visual fixes just to maintain momentum.

1. Identify the failed step and what evidence is missing (e.g. browser rendering, screenshots, animations, asset loading).
2. Diagnose the root cause and test a fix with a small reproducible check.
3. Restore the primary process or establish and validate an equivalent method **before** treating an output as review-ready. If blocked, explain the limitation and request a decision instead of silently downgrading quality.
4. After restoration, repeat checks affected by the failure and inspect the *rendered* result, not merely HTML/CSS/JS syntax.
5. For visual skin previews, render actual HTML at representative mobile width in Chromium (using DOM/source injection when local file URL navigation is administrator-blocked), inspect full screenshots for frame placement, overlays, logo integrity, text occlusion and overall fidelity, then package the phone ZIP. Verify animation/interaction separately where tooling allows and disclose unverified behavior.
6. Keep a known-good baseline so a broken experiment can be reverted without damaging previously approved sections.
7. Document a newly proven workaround for reuse, along with its limitations; don't mistake a rendered screenshot for an end-to-end production test.

This reliability gate applies to future DroidAtlas themes, preview tooling, tests, and release workflows.


- **v1.2 — 2026-11-28:** Stop and repair broken primary workflows before using inferior substitutes; require actual mobile browser rendering and inspection prior to delivering visual skin previews.
