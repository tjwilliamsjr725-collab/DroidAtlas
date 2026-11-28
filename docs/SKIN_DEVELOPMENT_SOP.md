# DroidAtlas Skin Development SOP

**SOP ID:** DA-DESIGN-001  
**Version:** 1.0 (working SOP; owner-approved November 28, 2026)  
**Status:** Approved working process; refine with experience.  
**Owner:** DroidAtlas project owner  
**Applies to:** All future full skins, event/seasonal themes, and visual refinements.  
**Reference project:** Christmas Command (see issue #11).

## 1. Purpose

Make skin creation fast, repeatable, and easy to review. The assistant handles the analysis, implementation, packaging, documentation and release hygiene; the owner provides creative direction, reviews actual phone previews, and explicitly approves changes. Do not require the owner to write CSS, provide unnecessary technical details, or repeat settled preferences.

**Working rhythm:** **Agree on direction → lock requirements → build preview → owner reviews → log decisions → group corrections → repeat → approve → production testing and release.**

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

## 8. Iteration plan: five review gates

| Pass | Assistant handles | Owner reviews |
|---|---|---|
| **1 — Structure & readability** | Border weights, navigation opacity, visual hierarchy, clean framing, card definition. | Clarity, ease of reading, balance and whether clean areas stay clean. |
| **2 — Material realism** | Physical-surface details: believable glass, snow, enamel, metallic construction, frosted trim, engineered joints, subtle textures. | Realism, consistency and whether the theme feels more premium than a slide mockup. |
| **3 — Lighting integration** | Distinct environment-specific fixtures, realistic placement, localized light spill and reflections. | Mood, restraint, uniqueness and whether lights feel built in. |
| **4 — Depth & micro-detail** | Bevels, inner shadows, edge highlights, corner construction, typography hierarchy, microtexture and careful accent cleanup. | Finished quality without clutter or reduced usability. |
| **5 — Cohesion & final approval** | Cross-section harmony, cleanup, acceptance comparisons, final preview and release-readiness summary. | Approval, last small changes, or another targeted iteration. |

**These passes are flexible**, not five mandatory separate deployments. Combine related work (e.g. Pass 1 with early Pass 2) when it reduces overhead. Reorder when screenshots reveal a higher-impact fix. Never advance an unapproved major direction as “final.”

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

**Approved November 28, 2026**, issue #11:
- Rebirth = **Winter Wonderland**: convincing snow/ice, classic outdoor colored Christmas bulbs.
- Fusion = **North Pole Workshop**: engineered fabrication panels and integrated modern LED lighting.
- Droidex = **Christmas Collection Archive**: clean green/red gradient, stronger lower-card borders and restrained warm indoor string lights; avoid repetitive frost across the long roster.
- Preserve candy-cane nav surround; use opaque readable nav buttons.
- Logo completely unchanged; Default unchanged.
- Current owner preference: move from PowerPoint-like gradients to physically convincing materials, integrated lighting and layered depth.
- Group notes until the owner says to implement, then produce phone preview and receive approval before production merge.

This example defines the initial reference for the *method*, not a mandated Christmas aesthetic for future skins.
