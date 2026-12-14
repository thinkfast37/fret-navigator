# Tasks: Chord Extensions

**Input**: Design documents from `/specs/010-chord-extensions/`

**Prerequisites**: plan.md, spec.md, research.md

**Tests**: Required (constitution Principle IV). Each test task precedes its
implementation task.

## Phase 1: User Story 1 — See the key's other notes around the chord (P1)

- [X] T1001 [US1] In `tests/fretboard.test.js`: AC-10.1.1 (every label mode, several
  qualities), AC-10.1.2 (D major in C Ionian), AC-10.1.4 (capo, Relative) and AC-10.1.5
  (tab order, accessible name, audio). In `tests/piano.test.js`: AC-10.1.6. In
  `tests/styles.test.js`: AC-10.1.3 (three gray tokens, contrast, radii below the chord
  tone's).
- [X] T1004 [US1] In `src/js/fretboard.js`: `isExtension` in `describePitchClass()` and
  `applyNoteState()`, the accessible name (R-1001). In `src/js/keyboard.js`: the key's
  accessible name. In `src/css/styles.css`: the gray tokens and `.is-extension` rules
  (R-1002).

## Phase 2: User Story 2 — Turn extensions on and off (P1)

- [X] T1002 [US2] In `tests/controls.test.js`: AC-10.2.1, AC-10.2.2, AC-10.2.3 (a first
  visit, through the DOM). In `tests/fretboard.test.js`: AC-10.2.4. In
  `tests/state.test.js`: AC-10.2.3 (the default and the setter).
- [X] T1005 [US2] In `src/js/controls.js`: the Show extensions toggle in the chord
  controls, Chord view only. In `src/js/state.js`: `setShowExtensions()`.

## Phase 3: User Story 3 — Keep the choice (P2)

- [X] T1003 [US3] In `tests/main-piano.test.js`: AC-10.3.1. In `tests/state.test.js`: AC-10.3.2
  (v5 and v3 payloads) and AC-10.3.3; both again in `tests/controls.test.js`, on screen
  (check:trace T6 reads them as UI-level).
- [X] T1006 [US3] In `src/js/state.js`: `SCHEMA_VERSION` 6, `migrateV5ToV6`,
  `showExtensions` default and validation (R-1003). Test defect corrected (§2a): four
  assertions in `tests/state.test.js` expected a saved payload's schemaVersion to be 5;
  FR-039/FR-040 require the *current* version, which this feature raises, so they now
  expect 6 (as features 008 and 009 did). No assertion was relaxed, narrowed or removed.

## Phase 4: Polish & gates

- [X] T1007 Run all four gates; regenerate and commit the matrix. Register the feature in
  `spec-trace.config.json` and `tests/ac-coverage.js`. Feature 003's AC-3.2.3 revised
  first (its T-entry is in `specs/003-chord-mode/tasks.md`).

## Dependencies

- Each test task before its implementation task; T1006 before T1004 and T1005 (both read
  the setting); T1007 last.
