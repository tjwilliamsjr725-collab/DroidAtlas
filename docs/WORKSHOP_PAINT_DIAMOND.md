# Diamond — premium material development

Owner direction December 3, 2026, 11:44 EST: reuse Gold as the premium material template, skin over its approved geometry and mechanical Hero subjects like the basic paints. Use the in-game Diamond color reference (1000017047.jpg) and existing acquired Diamond procedural material (original dielectric facet plate, not an extracted game asset). Gold production merge c9f6aac553c0193b2e22aa138f0f71e90a4f35e2; develop separately on feature/workshop-paint-diamond.

Approved scope for initial preview: electric blue/sapphire palette, same Hero subjects through runtime color/refraction treatment, same chamfered gold-template frame geometry recolored crystal blue, header, active controls, Rebirth cards, Droidex droid cards and complete Information menu. Use existing restrained 14-second effect placement, preserve reduced motion. Existing logo, data, collection semantics, geometry, other themes and acquired-state material behavior remain untouched. Exact existing plate shared lazily from the existing renderer; no separate canvas loop.

Explicit exceptions: Fusion recipe **background** remains a neutral temporary sapphire face; no gold plaque or stamp imported. Droidex **filter card** remains the shared functional baseline, no coin or finalized border/face/art. Both require owner-specific artwork decisions before final acceptance. Reuse existing recipe/field dimensions and card chrome where appropriate; do not assume these placeholder treatments approved.

Initial palette proposal: #1769E7, #123EAD, #36B9F6, #73C6F1, #DEFBFF, #10294B, #071225, #E8FAFF. Supporting shades and runtime art tint chosen for initial preview; visual acceptance pending. Gold template derived at source from approved rules in separate scoped Diamond module; Gold CSS remains unchanged. No production authorization. Insert Diamond after Gold in ascending material order.

Initial validation: exact subject URLs, shared procedural plate presence, geometry, reduced motion, reserved sections, theme persistence and existing full regression. 

## Cut-crystal border approval — December 3, 2026, 11:57 EST

Owner approved the rendered faceted Diamond border concept (diamond_droidatlas_dashboard.png) and directed its application to all cards. Replace recolored metal/bolts with repeated angular blue/cyan crystal planes, icy edge highlights, dark sapphire inner channel and precision-cut corner caps; retain the common 18px inward-only footprint and card geometry. One reusable nine-slice vector throughout Heroes, requirement cards, recipe cards, Droidex filter and individual droid cards. No additional animation. Filter border now included by explicit owner approval; filter face/artwork and Fusion recipe backgrounds remain reserved. Original Gold theme and acquired material remain unchanged. Initial Diamond validation 47154573460 passed; Gold post-merge 47154251157 passed. Updated preview/regression pending. Production not authorized.

## Diamond Fusion crystal plaques — December 3, 2026, 12:01 EST

Owner confirmed the cut-crystal border worked and authorized precision-cut blue diamond recipe plaques: deep sapphire crystal face using the exact existing procedural facet plate, frosted recessed ingredient panels, bright engraved-style headings, one original brilliant-cut jewel with the canonical insignia laser-etched via luminance mask in every artwork slot. Retain approved common crystal frame, live geometry and recipe/rarity semantics. Local jewel-only refractive sweep uses an 18-second cycle staggered in three groups; no card-face animation; reduced motion suppresses decorative sheen. Timing and vector jewel design selected during implementation, pending visual acceptance. Rebirth, Hero artwork, Gold and all other skins unchanged. Droidex filter artwork remains reserved. Prior border full run 47156970260 passed. New preview and regression pending; production not authorized.

## Fusion engraving visibility refinement — December 3, 2026, 12:04 EST

Owner reported the initial jewel etching was barely visible. Increase the exact existing insignia from a maximum 34px to 54px (responsive 58% of art field), use full-opacity deep sapphire engraving with a pale bevel highlight, center the impression lower on the jewel, and keep it above the reduced-intensity refractive sweep. No other card or theme changes. Visual acceptance and validation pending.

## Fusion acceptance and Droidex filter controls — December 3, 2026, 12:07 EST

Owner accepted the revised high-contrast Diamond engraving and moved to Droidex filter. Lock Fusion art, plaques, ingredients, crystal frame and current local reflection behavior. Apply sapphire panel finish, blue search/select surfaces and blue missing-only checkbox accent inside the existing filter card; keep live layout and common border. Create separate diamond DroidAtlas emblem artwork preview for approval before adding the asset. No artwork placed yet. Gold and other tabs unchanged. Validation pending; no production authorization.

## Droidex filter emblem — December 3, 2026, 12:13 EST

Owner supplied the canonical compass/droid logo screenshot (1796317857454.jpeg), rejected a different emblem direction by requesting the actual logo, and approved the full diamond compass emblem render (generation 3a39609a-8bb8-48e1-bb37-f26343be5f1b) for the filter artwork. Use exact approved image, reduced from 1254 square RGBA to 420 square transparent WebP, quality 88, 75014 bytes, SHA-256 e5a52b2d8a685b9a6f004d64284251f57f974a2bac212604a602de686b36d2dc. Existing right-hand artwork slot only, contain, no new control or layout changes; hide at <=300px as existing Gold behavior. No additional motion. Header logo, Fusion, Rebirth, other skins and tracking remain unchanged. Owner approval covers art placement; integrated preview and regression pending. Production not authorized.

## Final visual acceptance — December 3, 2026, 12:20 EST

Owner approved final Diamond filter artwork; all original theme design locked. Full validation 47160226717 passed. Owner requested shared Fusion rarity filtering and subsequently approved Default preview and all-theme skin rollout on feature/fusion-rarity-default-preview, descended from the accepted Diamond candidate. Original Diamond branch retained as rollback/reference. No production authorization yet.

## Owner lock — December 3, 2026, 12:42 EST

Owner approved and directed lock of the complete Diamond + all-theme Fusion rarity filter candidate. Full regression 47162642837 and Vercel preview passed. Preserve this exact application snapshot as the release candidate; Rainbow will branch from this lock separately. Production authorization has not been given.
