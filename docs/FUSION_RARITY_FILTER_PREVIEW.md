# Fusion rarity filter — Default-only approval preview

Owner requested a compact rarity dropdown shared across themes, then directed a Default-only preview using the approved card layout on December 3, 2026, 12:22 EST. This isolated branch is based on the fully approved Diamond candidate b4394e60c3a1cefac0b91c226db71a2f1a01095a; no changes to Diamond release branch or production. Default blue Fusion card styling, single-row label + native dropdown directly below Hero. Existing groups drive actual options and filter; All restores all 28, selected rarity updates visible groups and count while retaining verification chip. No persisted filter state or data mutations. Other themes remain unchanged until owner approves layout and authorizes rollout. No production authorization. Full regression pending.

## Shared rollout — December 3, 2026, 12:25 EST

Owner accepted Default compact filter and authorized application to all 12 themes with matching skin treatment. Enable one shared function; preserve selection across theme changes within the session, reset on reload. Correct inherited global 56px select height to 34px after Default preview browser run 47161858383 failed its compact fit assertion (other jobs passed). Reuse existing paint wear and palettes, Gold plaque and Diamond crystal frame/finish, Christmas chalkboard/wood edges, Midnight steel frame, Cupid white ticket/gold filigree with burgundy control. Compact seasonal/premium frame scale selected to fit existing row; no new artwork, motion or changed recipe data. Test every rarity, count, verification chip, geometry and theme styling at 320/393/1024. Branch remains candidate for release, no production authorization.

## Owner lock — December 3, 2026, 12:42 EST

Owner approved and directed lock of the complete Diamond + all-theme Fusion rarity filter candidate. Full regression 47162642837 and Vercel preview passed. Preserve this exact application snapshot as the release candidate; Rainbow will branch from this lock separately. Production authorization has not been given.
