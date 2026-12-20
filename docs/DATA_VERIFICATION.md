# DroidAtlas data validation standard — Dec 20, 2026

Approved for development preview; no production deployment by this audit. Baseline game data remains RB1–50 (v1.42); v1.43 changes are a separate release review. Exact historical acquisition tracking, droid identifiers, variant list, original themes and recipe order remain unchanged.

## Status policy

| Code | Canonical status | Meaning |
|---|---|---|
| IGV | verified-ingame | Directly observed in-game; screenshot or explicit owner confirmation recorded. |
| OV | verified-official | Developer directly confirms the specific fact; preserve linked source and version. |
| CV | cross-validated | Multiple version-appropriate public publications agree at stated precision, with documented source scope and potential upstream overlap. Not proof of independent gameplay or official permission. |
| PV | community-preview | Missing, stale or insufficient support; never assume. |
| DC | conflicting-community | Material disagreement; maintain existing display or pending value and queue for direct checking. |

A weaker source cannot overwrite IGV; a later substantiated game change instead opens a revalidation task. Cross-validate factual values only; do not copy third-party artwork, code, complete authored tables, or claim license affiliation. Aggregators and their underlying guides are not independent evidence. Recheck version/date, precision, source lineage and semantics before promotion. No automatic production updates.

## Baseline results

- Requirements: 21 IGV retained; 277 CV; 2 DC. All 300 match Helper; two guides disagree on P2 RB17 and P6 RB19. All 240 rows available from Tycoon Tools match, but that site is frozen Nov 26 and does not cover RB41–50.
- Credits: 21 IGV retained; 274 CV; 5 DC. RB36: SRB and Tycoon Tools report 1.19Qa, Helper rounds/displays 1.2Qa. Preserve Path 4 direct confirmation and exact pending for other paths; do not assume.
- SRB Control public path pages: all 300 agree on named droids/generic tiers; visible table collapses colors. The FAQ ladder supplies direct late minimum-color corroboration; 30 of 48 RB43–50 sets agree literally, 18 use Green where canonical is generic activated Kyber. Its eligibility guidance permits Scourge through Green, so Green is normalized to generic only for this comparison; never for acquired variants. Spot-check game behavior, especially after v1.43.
- Fusion recipes: separately all 28 IGV per Gina's Nov 28 confirmation; ingredient sets and order unchanged.
- Default fusion income: 28 CV, at published precision; ARM-CORE 1,035 inferred from 2,070 Gold at 2x. LOW-MO 11,700 matches Helper and reported v1.32 balance change; older 12,600 lists conflict and are recorded as stale. No exact in-game measurements claimed.
- Roster/variant status remains pending; review v1.43 Boss B9, B2EMO/B1 Mercenary, MPH (class disagreement), Scourge Prime (Protocol reported), Red Kyber and RB51–55 separately. No data values or storage keys changed in this audit.

## Targeted evidence queue

| Path | Rebirth | Field | Evidence requested |
|---|---:|---|---|
| 2 | 17 | Requirements | Screenshot path, RB, all droids/tiers; R7 vs B2-RP |
| 6 | 19 | Requirements | Screenshot path, RB, all droids/tiers; Gold vs Diamond Proto-Roller |
| 1, 2, 3, 5, 6 | 36 | Credits | Exact displayed cost with path and RB; do not spend credits merely to verify |

## Repeatable workflow

1. Run `npm run audit:data` for source-bound coverage and queue; `npm run test:integrity` includes verification regression tests.
2. DroidAtlas Update Watch compares newly released/changed published facts and flagged rows, reports provenance, precision and disagreements. It does not promote or edit data.
3. To review freshly collected row observations, prepare a JSON array of objects with `path`, `rebirth`, `source` (HTTPS URL), `observedOn` (YYYY-MM-DD), `version`, optional `requirements` (three objects with droid and variant), optional `credits` (formatted string). Run `npm run audit:data -- --observations review.json`. This is read-only and does not infer status or substitute Green for generic Kyber.
4. Review exact source facts, account for shared upstream data and known disputes; update only supported evidence and canonical status in an isolated branch. Recompute the evidence valueKey after new verification. Review CI and preview before release. Preserve fields with direct evidence and retain rollback.
5. The app's existing Data & Verification dialog exposes source links, current counts, scope and queue. Unknown or pending records stay clearly labeled. Existing collection data stays local; this does not install analytics or telemetry.

Source registry and field-level value binding are in `data/game-data.json` under `verificationAudit`, `requirementsAudit`, `creditsAudit` and fusion income `audit`. Use only public factual data and cite original sources. The registry records the observation date and known version/scope; publication source linkage is explicitly not proof of independent validation.
