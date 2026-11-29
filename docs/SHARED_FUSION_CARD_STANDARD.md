# Shared Fusion card standard — proposed v1.0

Status: proposed for owner review, 2026-11-29 01:25 EST. Applies to Default, Christmas Command, Midnight Celebration and future themes. Based on functional shared Fusion layout iteration 1 (source 2c8931c9057443eefcd124f517bd08afde15fa94, archive libfile_436dce8cdf3c8191ab5a48b9d7bae225). Inspected archived index.html: 28 recipe cards, exactly three ingredients each; longest ingredient Senate Hovercam, longest result Quad Sentry. No layout implementation in this documentation checkpoint.

## Shared structure
- Header: result name left, rarity badge right; reserve width for longest actual names and rarity. Remove repeated FUSION RECIPE subtitle. No repeated verification label; use locked aggregate indicator and Information tab.
- Body: two non-overlapping columns, target 63% ingredients and 37% artwork, with approximately 8px gap; proportion refers to available body space after gap. Three stacked equal-width ingredient bubbles, in exact existing order including duplicates. 3px vertical gap, target 30px minimum row height; full names, consistent text size, preserved contrast and separate outlines. No literal or CSS-generated plus signs. Use semantic grouping label.
- At normal mobile scale, uniform header and body geometry, target approximately 150px card height with 12–14px insets; final exact metrics set by measured longest name and existing border safe area, not arbitrary clipping. All cards same height at each supported normal viewport. Do not force long names to truncate, abbreviate or shrink. At narrow width, zoom or larger fonts, prioritize all text: expand rows/cards uniformly where possible, and reduce or remove art slot if necessary. Support wrapping of future longer names or ingredient counts instead of clipping data.
- Artwork slot is a structural, non-interactive element with no visible outline or placeholder in app. Default leaves it empty to preserve common geometry. Seasonal skins may fit their approved art inside it (contain, fixed anchor, no overlap or per-card collision search). Christmas preserves approved garland language while fitting its existing assets to the shared structure; Midnight preserves approved frame and popper/glasses/sparkler assets and rotation; review existing art placement before applying. No new art authorization.
- Shared layout owns dimensions, spacing and semantic structure; themes own colors, surfaces, borders, badges and artwork within available space. No structural layout overrides in seasonal CSS unless approved shared exception. No locked Information, Rebirth, or Droidex edits.

## Validation and release criteria
- 28 cards, exact three names per card/order/duplicates, result names, rarities and embedded game data unchanged. Compare against pre-refactor source, not merely post-refactor themes. No plus separators or redundant subtitle.
- Browser test Default, Christmas Command and Midnight at 320, 360, 393 and 430px plus desktop and increased text size; verify header and row alignment, height consistency at normal widths, no overflow or overlap, full long name legibility and art within slot. Visual inspection in all three themes. Preserve theme switching, persistence, exact variant history, Information interaction and RBP requirements/credits; compare locked unaffected views. Archive package, actual screenshots and checksum, commit/log validation. Owner visual approval before locking; no production deployment.

## Sequence
1. Obtain approval of proposed shared card standard and necessary changes to existing Fusion theme layouts.
2. Implement and test shared structure using Default as layout baseline.
3. Adapt Christmas and Midnight artwork using approved references, then verify all themes. Avoid modifying unrelated theme assets.
4. Review functional package, lock shared layout only after explicit approval, return to Midnight Phase 2b for final theme-specific refinement. Phase 2c and 2d remain deferred.
