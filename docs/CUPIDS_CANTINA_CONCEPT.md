# Cupid’s Cantina — Valentine’s Day 2027

## Phase 1 design scheme and living development checkpoint

**Owner approval:** November 30, 2026, 17:11 EST (all seven design-review items approved; no revision notes).
**Working branch:** `feature/cupids-cantina-2027`
**Production baseline:** `189c75a4bab5dcaf069e6ff5d66d309fde01d496` (Christmas Command refinement merged and owner-confirmed live November 30).
**Current status:** Phase 1 design scheme approved; global environment artwork not yet developed. Production application changes are not authorized.

## 1. Concept overview and design philosophy

A romantic desert-spaceport cantina at night: Mos Eisley-inspired architectural character, reimagined as an intimate date-night venue rather than a criminal meeting place. Original artwork and décor, not a direct recreation. An evening for two, somewhere in the Outer Rim.

Romance through atmosphere, not decoration alone. Warm, inviting, relaxed, intimate and slightly adventurous; not a luxury hotel, generic red/pink Valentine's skin, grimy crime den or cartoon heart explosion. The three app tabs represent different areas of one establishment with consistent materials and lighting.

## 2. Color scheme

| Family | Swatch | Hex | Role |
|---|---|---|---|
| Architecture | Warm sandstone | #C5A17D | Plaster and architectural surfaces |
| Architecture | Terracotta | #9C5943 | Clay and warm surfaces |
| Architecture | Dark walnut | #493027 | Tables, trim, furnishings |
| Architecture | Deep cocoa | #281C1C | Dark grounding surfaces |
| Romantic accents | Dusty rose | #C88089 | Subtle romance |
| Romantic accents | Burgundy | #702D43 | Upholstery and accents |
| Romantic accents | Desert plum | #493044 | Controlled contrast |
| Romantic accents | Antique brass | #B88B53 | Fixtures and trim |
| Illumination | Amber glow | #FFB563 | Primary environmental light |
| Illumination | Candlelight | #FFE5BC | Soft highlights and light lettering |
| Illumination | Rose light | #E986A5 | Indirect romantic light |
| Illumination | Soft cyan | #72B7BA | Sparse technological accents |

Environment-first, holiday-second. Sandstone, walnut and burgundy establish the physical setting; amber and rose provide romance. Cyan is sparse. Swatches are the design reference values; exact implementation may be refined for contrast and visual coherence.

## 3. Materials and motifs

Authentic, tactile, lightly weathered yet well-maintained desert plaster/adobe, walnut wood, burgundy woven upholstery, aged brass, translucent amber glass and dusty-rose linen. Curved walls, carved/recessed alcoves, arches, wood furnishings, softly illuminated sconces, paired place settings, bottles and glassware, small vases and flowers. Subtle hearts and Cupid arrows may be worked into patterns or trim; avoid dominant hearts, excessive sparkle, sterile glossy luxury surfaces, novelty styling and chalkboard-heavy treatment.

## 4. Lighting and atmosphere

- Amber sconces: primary illumination.
- Indirect rose lighting: romantic architectural depth.
- Table lanterns: localized pools of light.
- Cyan instrumentation: small sci-fi details only.
- Desert moonlight: cool contrast to the warm interior.
- Soft shadows and gradual glow falloff. Natural lantern flicker, gentle brightness fluctuations and limited ambient movement; no fast flashing, floating hearts or excessive particles. Reduced-motion support throughout.

## 5. Global environment and component direction

The main cantina establishes a unified venue: softly lit sandstone architecture, recessed alcoves, warm sconces, curved booths, optional distant night sky/outpost lights and restrained bar details. Keep the area behind live content sufficiently dark for readability. Calm rather than crowded.

| Component | Direction |
|---|---|
| Background | Layered sandstone architecture and softly illuminated alcoves |
| App header/title | Mounted cantina-style sign with indirect light |
| Navigation tabs | Inset architectural panels, restrained brass accents |
| Active tab | Warm rose and amber edge glow |
| Global effects | Soft, localized atmospheric lighting |
| DroidAtlas logo | Existing logo retained |

The conceptual floor plan places the bar and specials at the back, private dining booths on one side and starlight lounge on the other. This is a visual storytelling device, not a new navigation system or fixed floor-plan asset.

## 6. Rebirth Planner — private dining booths

A reserved, intimate alcove for two: curved sandstone, burgundy seating, walnut table, paired place settings and amber table lantern with rose accent light.

- Hero card: private booth scene; retain the live Rebirth level, credits and verification.
- Requirement cards: menu-inspired wooden holders, warm cream lettering, restrained brass trim, illuminated minimum-variant plaques; readable structured information. Reservation slips, order tabs and table cards are alternate inspirations.
- Cycle and Rebirth buttons: develop with the hero using the established functional structure; final materials and states to be reviewed.
- No intrusive artwork behind requirements; no playful chalk doodles.

## 7. Fusion Recipes — cantina bar and house specials

The venue's house specials and carefully selected pairings. Warmly illuminated glassware and bottles, sandstone arches, walnut counter and brass fixtures.

- Hero card: mounted house-specials board, warm wooden frame and downward amber lights; decorative glassware/bottles. Existing live title and counts remain.
- Recipe cards: individual menu placards, each with a distinct illustration in the established artwork field; preserve result, rarity, ingredients and controls.
- Candidate artwork rotation (preliminary, not final approval): paired drinks; desert rose; table lantern; house dessert; music droid; Cupid's arrow; love note; mechanical hearts. Refine individual assets during the relevant artistic stage.
- Reference: [Shared Fusion card standard](SHARED_FUSION_CARD_STANDARD.md).

## 8. Droidex — starlight lounge

A cinematic, intimate lounge with a view beyond the establishment. Arched window onto nighttime desert spaceport, distant lights and stars; burgundy seating and warm amber lighting.

- Hero card: window scene, paired drinks and illuminated table setting; live collection counter separate from art.
- Search/filter card: proposed miniature bartender droid preparing two drinks in a softly lit alcove, in the existing right-side artwork field. Lantern, shelf and side-table alternatives remain available during refinement.
- Individual droid cards: recessed architectural display panels, burgundy backing, aged brass and warm accent lighting; preserve existing acquired-state materials and Kyber color identities, exact acquisition tracking and independent variants.
- Filters, search, bulk and variant controls remain functional and unobstructed.
- Reference: [Shared Droidex filter standard](SHARED_DROIDEX_FILTER_STANDARD.md).

## 9. Motion schedule

| Element | Proposed effect |
|---|---|
| Wall sconces | Slow subtle brightness variation |
| Table lanterns | Natural warm flicker |
| Bar lighting | Gentle reflected illumination fluctuations |
| Lounge skyline | Occasional distant light movement |
| Bartender droid | Potential subtle mechanical movement, subject to refinement |
| Active controls | Restrained illumination transitions |

Lightweight, decorative, non-interactive layers that do not intercept touches, obstruct text or disrupt scrolling. Respect reduced motion and mobile performance. Motion proposals are not final implementation specifications.

## 10. Standards and development approach

Follow the current [SOP](THEME_DEVELOPMENT_SOP.md) and adaptable [SOG](THEME_DEVELOPMENT_SOG.md). Start from the current production Default functional baseline in a new theme, never overwrite Default. Maintain shared geometry, live text/counters, existing game data, acquisition history and storage compatibility. Use independent decorative artwork layers and theme-owned surfaces. Retain editable source, approved assets and useful evidence. Use responsive actual-app Vercel previews; proportionate validation during development and comprehensive exact-candidate validation before an explicitly authorized production release. Preserve rollback/recovery and complete a formal AAR.

## 11. Owner-approved direction

All seven items approved November 30, 2026, with no notes:
- [x] Cupid’s Cantina — official theme name.
- [x] Desert spaceport cantina architectural identity.
- [x] Sandstone, burgundy, amber and rose palette.
- [x] Rebirth Planner — private dining booths.
- [x] Fusion Recipes — cantina bar and house specials.
- [x] Droidex — starlight lounge.
- [x] Subtle, natural environmental animations.

The exact swatches, component concepts, floor plan, bartender droid and candidate motifs are documented design references/proposals for subsequent refinement, not individual final artwork approvals. The chat's illustrative reference images were inspiration, not generated/approved production assets; no image files are claimed saved here.

## 12. Development sequence / next checkpoint

| Milestone | Status |
|---|---|
| Phase 1 scheme | Owner-approved |
| Global background | Next — develop artistic direction from Default baseline |
| Global title/header and tabs | Pending |
| Rebirth cycle/select buttons and Hero card | Pending |
| Rebirth requirement cards and plaques | Pending |
| Fusion Hero card | Pending |
| Fusion recipe cards and art | Pending |
| Droidex Hero card | Pending |
| Droidex filter/search card | Pending |
| Droidex individual cards and variant controls | Pending |
| Integrated atmosphere, accessibility and responsive review | Pending |
| Release validation, explicit release approval, live verification and AAR | Pending |

**Handoff:** Resume with global environment/background artistic development. Present, refine and approve the background before advancing to global title/header and navigation styling. Use the existing Default app as functional reference and the approved palette/material board as artistic target. No production artwork, implementation or tests of Cupid’s Cantina exist yet. No application or production changes are included in this documentation checkpoint.

## 13. Documentation history

- 2026-11-30: Owner chose a Mos Eisley-style cantina with romantic mood lighting instead of criminal-dealing atmosphere, named Cupid’s Cantina, approved the seven-item Phase 1 review.
- 2026-12-01: Persisted approved design scheme and checkpoint on dedicated feature branch, based on the existing production release. No new design decisions or production release authorization inferred.
