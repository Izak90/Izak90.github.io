# Progresso persistente dos resumos e do treino

## Goal
Implement `_bmad-output/plan-progresso-estudo.md` as the sole feature specification.

## Current state
Shared engines serve nine summaries and seven training pages; the index uses the UC registry. Scores and errors have separate legacy storage.

## Constraints
Preserve content, anchors, question IDs, exams, calendar completion and existing results. Browser-local, accessible pt-PT controls and offline support.

## Plan
1. Add validated versioned storage with independent summary/training catalogues and actions.
2. Wire manual summary actions and confirmed training answers into shared controls.
3. Show separate counts in the study centre, refreshing on return and other tabs.
4. Precache the helper, document persistence, and run unit, validator and browser checks.

## Validation
`node --test scripts/study-progress.test.cjs`, `node scripts/validate.cjs`, full existing unit suite and browser/PWA scenarios from the source plan.

## Progress
- [x] Storage, shared controls, index, script loading and SW cache.
- [x] Unit persistence tests and path/content validator.
- [x] Full regression suite: 93 tests passed; validator: 0 errors/warnings.
- [x] Comunicação regeneration regression and isolated Ética/Marketing regeneration preserve helper loading and IDs.
- [ ] Browser/PWA verification.

## Decisions
Use native URL stems for identity. Retain actions outside the current catalogue but exclude them from counts. Never migrate legacy scores into practice history.

## Result
Pending final verification.
