# Shared Droidex filter card standard — v1.0

Status: owner-approved design locked 2026-11-29 EST. Implementation and functional approval pending.

## Shared layout
Applies to Default, Christmas Command, Midnight Celebration and future themes. Default is the structural and visual baseline before adapting seasonal skins.
- Full-width existing search field, placeholder “Search droids...”.
- One compact row of three labeled dropdowns: Class, Rarity, Type; initial displayed value “All” for each. Preserve current filter semantics and all options.
- Existing “Missing only” checkbox below the dropdown row.
- Class: All, Worker, Astromech, Battle, Protocol.
- Rarity: All, Common, Rare, Epic, Legendary, Mythic.
- Type: All, Standard, Fusion, Iconic.
- No horizontally scrolling filter lists; dropdowns wrap when necessary at narrow widths or larger text instead of clipping or truncating.
- Compact resting layout in Default; seasonal skins may use available space for artwork, without obscuring controls or altering shared filter order/function. Exact themed artwork and any additional height remain subject to separate visual review.
- Use accessible labeled controls, preserve keyboard and touch interaction, selected state, search, combined filtering and Missing only behavior.

## Boundaries
Individual Droidex cards frozen at latest validated glass-case checkpoint for now; no variant changes, roster restyling or geometry changes. Locked Droidex hero, Rebirth Planner, Fusion, shared transparency and game data/acquisition history remain protected. The owner has approved the shared dropdown design, not yet the implemented result. No production deployment.

## Validation
Implement from Default baseline, then adapt all existing themes. Compare full roster and exact acquisition state, test every dropdown option and combinations with search/Missing only, check empty results and reset to All, keyboard/touch/accessibility, width 320/360/393/430/1024 and increased text size. Retest existing theme switching, persistence and regression suite. Commit, capture actual browser screenshots in each theme, archive functional ZIP and validation, then obtain implementation approval. Midnight filter artwork direction: high-rise office suite overlooking a skyline with distinct fireworks, not repeated hero fireworks; implementation/refinement follows shared layout review.
