# Red — Workshop Paint development checkpoint

Owner direction December 2, 2026, 20:38 EST: implement the first static Workshop Paint skin using Default layout. Name exactly Red. In-game screenshot shows worn industrial red painted equipment, chipped edges and exposed dark metal. No seasonal scenes, extra artwork or new animation. Working palette anchored at #D23435; supporting colors in the CSS palette. Existing Default and accepted seasonal themes remain unchanged. Preserve rarity/status colors, variant materials, data, collection keys and behavior.

Branch `feature/workshop-paint-red` from accepted production `87a514bb566aa0dd948e45c02b59bfdab81cf542`. Theme selection marks paint options with data-workshop-paint; shared theme engine toggles data-da-paint. One reusable CSS module holds palette variables, color-independent static SVG edge wear and scoped decorative overrides. Future paint palettes can reuse the material rules. No changes to Default source files, semantic material selectors, data or production. Existing shared acquired-variant behavior (including its motion) is deliberately preserved; no new decorative animation. Actual-app review and CI pending. Production deployment not authorized.

2026-12-02 (20:45 EST): Owner approved the integrated Red preview and explicitly authorized production. Future straightforward paints should use palette-only owner approval and the same reusable framework, subject to validation. Initial candidate 2194903597f5201694bad923950e7e4c44f1ec4b: Vercel successful; CI run 47013774291 passed integrity, migration and storage; existing Midnight/Christmas browser suites passed but the new theme smoke script could not parse an over-escaped regex. Replace it with a literal substring assertion; no application source, colors or approved appearance changed. Rerun full checks, stage validated generated artifacts, validate PR and deploy. Production remains unchanged until gates pass.

## Basic Workshop Paint batch

Owner approved batching all six simple skins on December 2, 2026, 20:47 EST, superseding separate Red production release. At 20:50 EST supplied in-game Yellow, Blue, Worker Green, Astromech Purple and Battle Orange screenshots, and at 20:52 EST approved all five presented palettes. No separate artistic previews required; use exact approved anchors, shared Red wear and geometry, and supporting dark shades for readable controls. Keep production unchanged until the batch passes full validation and is staged for release.

| Paint | Primary | Secondary | Shadow | Highlight | Panel | Background |
|---|---|---|---|---|---|---|
| Yellow | #E3B52F | #C69A25 | #927019 | #F8D66B | #51411C | #19160E |
| Blue | #8D9DE8 | #6278C9 | #40579C | #B5C5FF | #26365D | #0C1426 |
| Worker Green | #38665F | #2C514B | #203B36 | #79A697 | #253E38 | #0D1B18 |
| Astromech Purple | #CC54D9 | #A63BB7 | #792589 | #EDA0F5 | #482052 | #190D21 |
| Battle Orange | #F57F48 | #C95A2D | #963D20 | #FFB080 | #592B19 | #21120B |

Red remains unchanged except explicit preservation of the Default neutral rarity foreground. CI run 47014310048 reached the new browser assertion and detected an inherited neutral rarity foreground change (warm white instead of Default white); preserve the original neutral rarity foreground, not a change to the approved paint palette. Extend the same theme reload, Default geometry, static chrome, semantic material and palette assertions to all six paints. Production release remains gated on full checks.

## Information dialog completeness (owner-directed December 2, 2026, 20:59 EST)

All six paint themes passed full regression in run 47015274024 before this addition. Owner requested matching Settings styling for Midnight Celebration and Cupid’s Cantina before releasing the paint batch, and a standing rule for future themes. Scope includes all three Information sections, preserving shared layout, scrolling, keyboard navigation, backup, theme persistence and semantic verification colors. Midnight uses navy/champagne gold; Cupid uses walnut/burgundy/brass; Christmas retains its approved green/gold outer shell with matching controls; the six paints inherit their own existing paint finish. Default is unchanged. Update SOP/SOG and verify all themes at mobile and desktop widths. No production merge yet.

2026-12-02 21:07 EST: Owner clarified seasonal Information menus must use the actual theme artwork and matching button treatments, not simply palette recolors. Previous run 47016261794 passed, but its simpler artistic approach was superseded. Reuse existing global Christmas artwork, Midnight pearl background, and Cupid cantina backdrop via canonical embedded asset tokens; theme-specific rail, controls, shadows and frames are based on accepted application treatments. Local translucent content scrims protect readability. No new artwork or decorative motion, and static Workshop Paint implementation remains unchanged. SOP/SOG updated. New exact artwork hash and active-button appearance assertions added; integrated artistic review pending.

## Final design acceptance and release authorization

December 2, 2026, 21:15 EST: owner reviewed the integrated preview and approved all six Workshop Paint skins and all seasonal Information menu refinements; explicitly authorized production release. Candidate 6afd0a523850848c66f0665ed47ea8da9f1b7427 passed full validation run 47017456032 (integrity, browser, migration, storage and aggregate gate); Vercel preview succeeded. Lock design; no further app changes authorized. Stage exact validated generated deployment artifacts on this branch, validate PR and merge after gates pass; verify live deployment and obtain owner live confirmation before closeout AAR. Prior main/rollback: 87a514bb566aa0dd948e45c02b59bfdab81cf542. Production not yet changed at this checkpoint.

## Production acceptance — complete

PR #20 staged commit 8309949e1ecf56adf963014d220d3793f90859f5; full staging run 47018406234 and PR validation 47018925768 passed, then merged to main at 3f635798b5b9ce4351ca116a5a5d3b4da548a5b4 on December 2, 21:26 EST. Pages run 47019715026, post-merge full validation 47019717160 and Vercel succeeded. Owner confirmed at 21:44 EST: “Live testing passed. The push worked.” Release accepted; see [batch AAR](WORKSHOP_PAINT_BATCH_1_AAR.md). Prior rollback 87a514bb566aa0dd948e45c02b59bfdab81cf542. Gold and theme list ordering are separate next-release scope, not part of this release.
