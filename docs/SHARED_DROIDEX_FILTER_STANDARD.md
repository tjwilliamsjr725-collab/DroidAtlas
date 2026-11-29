# Shared Droidex filter card standard — v1.2

Status: owner-approved design locked 2026-11-29 EST. Dropdown functionality and left-column visual format explicitly approved 2026-11-29 EST; cross-theme implementation validation pending.

## Shared layout
Applies to Default, Christmas Command, Midnight Celebration and future themes. Default is the structural and visual baseline before adapting seasonal skins.
- Full-width existing search field, placeholder “Search droids...”.
- One compact left-aligned vertical column of three labeled dropdowns: Class, Rarity, Type; initial displayed value “All” for each. Preserve current filter semantics and all options.
- Existing “Missing only” checkbox below the dropdown column, left-aligned.
- Class: All, Worker, Astromech, Battle, Protocol.
- Rarity: All, Common, Rare, Epic, Legendary, Mythic.
- Type: All, Standard, Fusion, Iconic.
- No horizontally scrolling filter lists; controls grow naturally with larger text rather than clipping.
- Preserve the original filter card envelope at the standard 393px viewport: 195px Default and Midnight, 202px Christmas. Keep the search full-width at top, three dropdowns and Missing only stacked on the left (170px nominal column width), with an open artwork field on the right. Original heights are minimums; allow modest natural growth for the approved stack and larger text. The approved local visual reference used a subtle dashed artwork placeholder; seasonal artwork may replace it. Exact themed artwork remains subject to separate visual review.
- Use accessible labeled controls, preserve keyboard and touch interaction, selected state, search, combined filtering and Missing only behavior.

## Boundaries
Individual Droidex cards frozen at latest validated glass-case checkpoint for now; no variant changes, roster restyling or geometry changes. Locked Droidex hero, Rebirth Planner, Fusion, shared transparency and game data/acquisition history remain protected. The owner has approved the shared dropdown functionality and left-column format. No production deployment.

## Validation
Implement from Default baseline, then adapt all existing themes. Compare full roster and exact acquisition state, test every dropdown option and combinations with search/Missing only, check empty results and reset to All, keyboard/touch/accessibility, width 320/360/393/430/1024 and increased text size. Retest existing theme switching, persistence and regression suite. Commit, capture actual browser screenshots in each theme, archive functional ZIP and validation, record validated implementation against the approved visual reference; do not reopen the approved layout without owner direction. Midnight filter artwork direction: high-rise office suite overlooking a skyline with distinct fireworks, not repeated hero fireworks; implementation/refinement follows shared layout review.
