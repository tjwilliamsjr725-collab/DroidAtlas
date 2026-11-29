# DroidAtlas Theme Development SOP v1.1

Status: Owner approved, 2026-11-28 (EST), following Christmas Command AAR.
Scope: All future theme development, beginning with New Year's.

## Governing rules
- GitHub is the source of truth; chat is a workspace, not the repository.
- Preserve production game data, historical exact-variant Droidex acquisitions, core functionality and all previously approved themes.
- Neither owner nor assistant may silently deviate from the current phase or approved scope. Identify the deviation, applicable SOP requirement, risks, recommended phase, and obtain explicit owner approval before implementation. Record approved exceptions, rationale, affected files, retest requirements and approval date. Brainstorming does not constitute implementation approval.
- Record the current phase, branch, exact commit, approved section references, open work and next action in a persistent development log. On session interruption, verify these against GitHub before resuming. Never substitute an earlier preview.
- Commit each completed iteration before delivering its preview. Preview from the committed source; record the commit and preserve a downloadable ZIP when needed.
- A section approved by the owner is locked. Any change to it requires explicit approval and renewed visual and functional checks.
- No production push without final owner approval and verified build/test results.

## Phase gates
0. Preparation: branch from current main, record base commit, preserve existing themes, establish requirements and development log.
1. Concept: agree palette, materials, visual identity, animations and environmental effects; obtain approval.
2. Implementation: 2a Rebirth Planner; 2b Fusion; 2c Droidex; 2d global effects. For each iteration: implement, commit, test, preview, owner approval and lock. Save visual references for approved sections.
3. Integrated QA: compare each tab with its approved references; test animations, theme isolation, switching and preference persistence, game data, exact-variant historical acquisition tracking, navigation, mobile layout/performance and JS errors. Record results and limits; do not claim unperformed tests.
4. Final inspection: remove development controls/testing labels, preserve all approved visuals. Present user-facing release candidate. Archive approved package, screenshots, checksum and approval record before deployment. Verify recoverability.
5. Production: use pull request, inspect actual CI build and regression results, merge after approval, verify main and public deployment. If interrupted, inspect branch, commits, PR and deployment before retrying. Do not push again if merge succeeded. Preserve rollback reference.
6. Closeout: independent user testing, release documentation, archive and short AAR.

## Christmas Command AAR
Sustain: concept art, section-by-section iteration, functional mobile previews, isolated styling, explicit approval gates and independent user verification.
Improve: prevent stale baselines and session-dependent state, add visual regression checks, verify deployment status before retries, prefer staging preview over repeatedly transferring full builds. The root cause of prior session interruptions was not established.
