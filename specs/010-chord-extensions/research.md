# Research: Chord Extensions

**Feature**: 010-chord-extensions | **Date**: 2026-12-14

## R-1001 — An extension is a ghost that is shown, not a new membership rule

**Decision**: `fretboard.js`'s `describePitchClass()` keeps deciding `isGhost` (in the
scale, not in the chord, Chord view) exactly as before, and adds
`isExtension = isGhost && state.showExtensions === true`. An extension carries both the
`is-ghost` and `is-extension` classes and its ordinary label; a plain ghost keeps an empty
label. The stylesheet restyles `.is-ghost.is-extension`.

**Rationale**: The set of notes is the one feature 003 already computes (FR-104), so the
capo binding rule (AC-3.2.8), the piano (FR-604) and feature 009's faint key tint
(AC-9.1.4/2, which reads `isGhost`) all keep working without a second derivation. Only
the look and the label differ.

**Alternatives rejected**:

- *A separate `isExtension` exclusive of `isGhost`*: every consumer of `isGhost` (key
  tint, tab order, tests) would need a second branch for the same notes.
- *Chord-relative names (sus2, maj7) computed in `theory.js`*: offered to the maintainer
  and declined; the label setting already says what each note is.

## R-1002 — Three gray tokens, sizes in the stylesheet

**Decision**: `:root` gains `--color-extension-fill` (#2a2e35), `--color-extension-border`
(#6b717b) and `--color-extension-text` (#c3c7ce). Extension radius is 11 on a fretted
board (chord tone 16), 9 on a white key (13) and 6 on a black key (9), with a smaller
label to fit.

**Rationale**: FR-052 keeps colours central. The text on the fill is about 8:1, well past
4.5:1. The fill is a little lighter than the page background (#14171c) so the circle
reads on the board, and darker than the neutral marker (#3a3f47) so it sits behind the
chord.

## R-1003 — schemaVersion 5 → 6

**Decision**: `showExtensions` (boolean, default true) joins the saved settings behind
`migrateV5ToV6`, which adds `showExtensions: true` and keeps everything else. A
non-boolean stored value fails validation and falls back to defaults, as `keyHue` does
(R-902).

**Rationale**: Same shape as feature 009's migration. Not reversible by a later commit;
the maintainer was told before choosing the landing mode.
