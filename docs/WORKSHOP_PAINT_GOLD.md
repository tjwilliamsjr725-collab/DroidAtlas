# Gold — Workshop Paint development handoff

## Authority and scope

Owner approved direction December 2, 2026, 21:34 EST. Implement Gold as a premium material skin, named exactly Gold as in the game. Start from production commit 3f635798b5b9ce4351ca116a5a5d3b4da548a5b4 on branch feature/workshop-paint-gold. Production of the preceding basic paint batch deployed successfully (Pages 47019715026; full post-merge validation 47019717160); owner live acceptance confirmed at 21:44 EST; batch AAR saved in main. Gold is a separate development scope; no Gold production authorization yet.

## Reference and palette

Owner's Gold workshop screenshot supplied December 2, 21:28 EST (conversation attachment 1000017046.jpg). Screenshot is **color reference only**: faceted geometry is part of the building, not the gold finish. Warm amber gold, smooth satin-to-polished metal, no facets, gemstones, chipped paint or rust. The surrounding red illumination is not a second paint color.

| Role | Value |
|---|---|
| Primary | #D99A35 |
| Deep gold | #AF6818 |
| Metallic shadow | #8B4A10 |
| Warm reflection | #F4CC71 |
| Polished highlight | #FFE7A3 |
| Dark panel | #493019 |
| Background | #1B130B |
| Text | #FFF5DE |

Supporting dark UI colors may be tuned for contrast. Use broad highlights, polished edges and subtle machining grain, not flat yellow or orange paint. Preserve Default geometry.

## Material behavior — agreed direction

- Slow, soft metallic reflection sweep on major gold rails and frames (header, selected navigation, Hero frames); local and restrained, not every card simultaneously.
- Selected tabs, cycle buttons and Information tabs have a brighter polished face and sharper reflected highlight. Key actions use the same material language.
- Brief reflection response on hover/focus where applicable; on touch use equivalent selected/pressed treatment without requiring hover. Maintain visible keyboard focus.
- Most cards remain calm, with static satin gold and recessed dark bronze surfaces. No environmental or full-screen animations. Do not change existing collected-variant materials or their independent motion.
- Respect prefers-reduced-motion: disable decorative movement while retaining static highlights. Avoid layout shift, pointer interference and unnecessary animation work. Exact timing/strength is delegated for development, pending integrated visual review.

## Implementation and validation

Reuse the existing Workshop Paint infrastructure where appropriate, but separate smooth metallic material from the six basic chipped-paint finishes. Inspect shared theme registration and CSS before choosing the smallest safe extension. Apply to header, background, navigation, Rebirth, Fusion, Droidex and the entire Information dialog (General, Settings, Data & Verification). Preserve live controls, geometry, readable content and semantic rarity, verification and acquisition colors. Gold is a theme, not evidence of any acquired Gold droid; no collection, game data, storage, backup, logo or accepted-theme changes.

Use approved palette and material behavior to build one integrated preview, verify actual browser at mobile/desktop widths, check normal/reduced motion, theme switching and persistence, geometry and material isolation, and relevant data/storage invariants. Present integrated preview for approval; full release checks and explicit authorization before production. Retain rollback and one formal AAR at closeout.

## Status

Direction approved; development authorized. Handoff only: no application implementation or Gold deployment in this checkpoint.

## Appearance ordering — owner direction 21:44 EST

Default first; basic colors next (retain existing sequence, with Battle Orange before Astromech Purple to match the planned base-color order); material themes next in ascending in-game rarity, starting with Gold when implemented; seasonal themes by recurring calendar date starting with New Year, then Valentine's, then Christmas. Future materials with unknown rarity need owner/game confirmation before insertion. Keep identifiers and storage unchanged; only reorder display options. This next-update change is separate from the accepted Batch 1 release.
