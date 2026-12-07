# Shared Droidex filter card standard — v1.2

Status: accepted reusable layout reference, November 29–30, 2026. Current implementation uses direct dropdown handlers after consolidation. Adapt deliberately if a better shared layout is agreed; this is technical guidance, not a mandatory approval sequence.

## Shared layout
Applies to Default, Christmas Command, Midnight Celebration and future themes. Default is the structural and visual baseline before adapting seasonal skins.
- Full-width existing search field, placeholder “Search droids...”.
- One compact left-aligned vertical column of three labeled dropdowns: Class, Rarity, Type; initial displayed value “All” for each. Preserve current filter semantics and all options.
- Existing “Missing only” checkbox below the dropdown column, left-aligned.
- Class: All, Worker, Astromech, Battle, Protocol.
- Rarity: All, Common, Rare, Epic, Legendary, Mythic.
- Type: All, Standard, Fusion, Iconic.
- No horizontally scrolling filter lists; controls grow naturally with larger text rather than clipping.
- Preserve the original filter card envelope at the standard 393px viewport: 195px Default and Midnight, 202px Christmas. Keep the search full-width at top, three dropdowns and Missing only stacked on the left (170px nominal column width), with an open artwork field on the right. Original heights are minimums; allow modest natural growth for the approved stack and larger text. The original dashed artwork placeholder remains available in the shared pseudo-element. Owner direction, December 6, 2026 EST: Default and the six basic Workshop Paint themes leave the field visually blank (transparent border, no background), without removing the reusable artwork layer or altering its geometry. Paint-family override is scoped to `html[data-da-paint]`; premium and seasonal themes are excluded. Other and future themes may apply their existing or new artwork to the shared layer without recreating the slot. Use theme-specific art as appropriate.
- Use accessible labeled controls, preserve keyboard and touch interaction, selected state, search, combined filtering and Missing only behavior.

## Applying the pattern
Preserve live search and filtering semantics, accessibility and collection history. Keep themed art clear of controls. The accepted Midnight continuous gala reception hall is a useful full-card background pattern beneath translucent controls; do not automatically reskin other themes. Test affected options and combinations, search/Missing only, empty results, larger text and narrow/mobile/desktop widths. Shared geometry changes warrant cross-theme review; follow the SOG for proportionate validation.

Historical approved reference: source 91717079637f0154e5c9e6ca011bfe90aa6f83be, screenshot libfile_51619276720c819190009c60d7a2f0ac, prior CI 46311399748. Final consolidated cross-theme validation: run 46433678004. Exact geometry is a useful baseline, not a prohibition on future improvements.
