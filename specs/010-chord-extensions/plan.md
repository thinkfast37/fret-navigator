# Implementation Plan: Chord Extensions

**Branch**: `claude/trusting-brown-1bd21t` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/010-chord-extensions/spec.md`

## Summary

`state.js` gains `showExtensions` (default on) behind a schemaVersion 5 → 6 migration
(R-1003). `fretboard.js`'s shared `describePitchClass()` marks a shown ghost as an
extension and gives it its label (R-1001), so the fretted boards and the piano follow
together. `styles.css` draws `.is-extension` smaller and in three gray tokens (R-1002).
`controls.js` adds a "Show extensions" On/Off toggle to the chord controls in Chord view.
Shipped with a dated revision of feature 003's AC-3.2.3.

## Technical Context

**Language/Version**: ES2022 modules, no build step

**Primary Dependencies**: None added

**Storage**: `localStorage` — **schema change**: version 5 → 6 adds `showExtensions`
(true). The migration rewrites saved settings on load and is not reversible by a later
commit; the maintainer was told so before choosing the landing mode.

**Testing**: `tests/fretboard.test.js` (DOM-capable: markers, labels, capo, audio),
`tests/piano.test.js` (DOM-capable: keys), `tests/controls.test.js` (DOM-capable: the
toggle), `tests/main-piano.test.js` (DOM-capable: the choice through a reload),
`tests/styles.test.js` (DOM-capable: tokens and sizes), `tests/state.test.js` (default,
migration, fallback)

**Constraints**: No consumer re-derives highlight membership (FR-104, FR-604). Colours
stay tokens in `:root` (FR-052). `theory.js` is untouched.

## Constitution Check

| Principle | Assessment |
|---|---|
| I. Music Theory Correctness | PASS — no musical arithmetic changes; extensions are the existing ghost set. |
| II. Visualization Consistency | PASS — a fret and a key of the same pitch class agree by construction; extensions differ from chord tones by size as well as colour. |
| III. Audio Behavior | PASS — untouched; extensions play like ghosts did. |
| IV. Testing Standards | PASS — AC-10.x tests, DOM-level for every criterion about the board or a control. |
| V. Simplicity & Scope Discipline | PASS — one boolean, one versioned migration, no dependency. |

No violations.

## Project Structure

```text
src/js/state.js           # CHANGED — showExtensions, setShowExtensions(), schema v5 -> v6
src/js/fretboard.js       # CHANGED — isExtension in describePitchClass/applyNoteState, aria
src/js/keyboard.js        # CHANGED — aria-label says "extension"
src/js/controls.js        # CHANGED — Show extensions toggle in the chord controls
src/css/styles.css        # CHANGED — three gray tokens, extension marker rules
tests/*.test.js           # CHANGED — AC-10.x
```

## Traceability Matrix

| Plan item | Covers | Acceptance Criteria | Implementation tasks | Test tasks |
|---|---|---|---|---|
| **P-901** | Scale notes outside the chord drawn as smaller gray labelled markers, on every instrument | AC-10.1.1, AC-10.1.2, AC-10.1.3, AC-10.1.4, AC-10.1.5, AC-10.1.6 | T1004 | T1001 |
| **P-902** | The Show extensions toggle, Chord view only, starting on | AC-10.2.1, AC-10.2.2, AC-10.2.3, AC-10.2.4 | T1005 | T1002 |
| **P-903** | The choice persisted, schemaVersion 6 migration and fallback | AC-10.3.1, AC-10.3.2, AC-10.3.3 | T1006 | T1003 |
