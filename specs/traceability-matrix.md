# Traceability Matrix

<!--
  GENERATED FILE — do not edit by hand.

  Regenerate with:  npm run trace:matrix
  It is checked by  npm run check:trace  (check T8), so an out-of-date matrix fails
  the build rather than sitting quietly out of step with the spec.

  The decisions live elsewhere. Which AC belongs to which plan item, and which tasks
  build and prove it, are authored in the plan's own Traceability Matrix. This file is
  that expanded one row per criterion, cross-referenced against the test suite, and
  marked with what is true right now.
-->

**Feature**: specs/001-fretboard-visualizer/spec.md, specs/002-default-root-scale/spec.md, specs/003-chord-mode/spec.md, specs/004-play-chord/spec.md, specs/005-display-overhaul/spec.md, specs/006-key-aware-chords/spec.md, specs/007-instrument-ukulele/spec.md, specs/008-instrument-piano/spec.md, specs/009-piano-key-hue/spec.md, specs/010-chord-extensions/spec.md
**Criteria**: 171 across 37 User Stories

**Coverage**: 121 of 171 criteria proven (70.8%)

| | Criteria | Share |
|---|---|---|
| 🟢 Proven | 121 | 70.8% |
| 🔴 Gap — CRITICAL | 50 | 29.2% |

A row is one *criterion*: an Acceptance Criterion that asserts one thing, or one Case of
an AC that asserts several. 🖵 marks a criterion that describes something a person sees or
does, which cannot be proved by a test with no document to look at.

🟢 proven · 🔵 waived · and 🟡 → 🟠 → 🔴
as a gap gets more serious. The colour only repeats what the row already says in words, so
nothing is lost reading this in greyscale, in a plain diff, or by someone who cannot tell
the red from the green.

## How a gap is ranked

Severity comes from the kind of gap, not from a judgement recorded per criterion, so it
cannot be talked down when a deadline is close.

| Severity | Gap | Why it ranks there |
|---|---|---|
| 🔴 **CRITICAL** | NO TEST — nothing names this criterion | Nobody has looked. This is the state an unbuilt requirement sits in. |
| 🔴 **HIGH** | WRONG TEST — a test names it but proves something else | The claim is unproven while reporting as covered. This is what hid US-2.2 and US-11.1/11.2. |
| 🔴 **HIGH** | NOT PROVABLE — UI-level, but only a pure unit test | Same failure, arrived at differently: `core/` cannot see a screen, whatever the test is named. |
| 🟠 **MEDIUM** | NEEDS CASES — a compound AC not decomposed | Partly proven. One test stands in for several claims, so some of them are unchecked. |
| 🟡 **LOW** | MISNAMED — right test, named in its own words | Proven. Clerical: the name has drifted from the spec's wording. |

🔵 **WAIVED** marks a gap deliberately left open, with its reason shown in the row. Only LOW
and MEDIUM may be waived — CRITICAL and HIGH are exactly the states that let unbuilt work
report as complete, so no reason clears them (Constitution Principle IV).

ᵃ marks a gap accepted as pre-existing debt (50 rows). It is reported but does not
fail the build, and it is outstanding work — never a settled decision.

## Coverage by User Story

| User Story | Criteria | 🟢 Proven | 🔵 Waived | 🔴 CRITICAL | 🔴 HIGH | 🟠 MEDIUM | 🟡 LOW |
|---|---|---|---|---|---|---|---|
| 🔴 US-1.1 | 5 | 0 | · | 5 | · | · | · |
| 🔴 US-1.2 | 6 | 0 | · | 6 | · | · | · |
| 🔴 US-1.3 | 3 | 1 | · | 2 | · | · | · |
| 🔴 US-1.4 | 4 | 1 | · | 3 | · | · | · |
| 🔴 US-1.5 | 2 | 0 | · | 2 | · | · | · |
| 🔴 US-1.6 | 5 | 0 | · | 5 | · | · | · |
| 🔴 US-1.7 | 6 | 0 | · | 6 | · | · | · |
| 🔴 US-1.8 | 11 | 6 | · | 5 | · | · | · |
| 🔴 US-1.9 | 13 | 0 | · | 13 | · | · | · |
| 🔴 US-2.1 | 3 | 0 | · | 3 | · | · | · |
| 🟢 US-3.1 | 6 | **6** | · | · | · | · | · |
| 🟢 US-3.2 | 9 | **9** | · | · | · | · | · |
| 🟢 US-3.3 | 3 | **3** | · | · | · | · | · |
| 🟢 US-3.4 | 1 | **1** | · | · | · | · | · |
| 🟢 US-4.1 | 4 | **4** | · | · | · | · | · |
| 🟢 US-5.1 | 3 | **3** | · | · | · | · | · |
| 🟢 US-5.2 | 2 | **2** | · | · | · | · | · |
| 🟢 US-5.3 | 1 | **1** | · | · | · | · | · |
| 🟢 US-6.1 | 7 | **7** | · | · | · | · | · |
| 🟢 US-6.2 | 2 | **2** | · | · | · | · | · |
| 🟢 US-6.3 | 3 | **3** | · | · | · | · | · |
| 🟢 US-6.4 | 3 | **3** | · | · | · | · | · |
| 🟢 US-7.1 | 5 | **5** | · | · | · | · | · |
| 🟢 US-7.2 | 6 | **6** | · | · | · | · | · |
| 🟢 US-7.3 | 2 | **2** | · | · | · | · | · |
| 🟢 US-7.4 | 3 | **3** | · | · | · | · | · |
| 🟢 US-8.1 | 7 | **7** | · | · | · | · | · |
| 🟢 US-8.2 | 9 | **9** | · | · | · | · | · |
| 🟢 US-8.3 | 5 | **5** | · | · | · | · | · |
| 🟢 US-8.4 | 4 | **4** | · | · | · | · | · |
| 🟢 US-8.5 | 3 | **3** | · | · | · | · | · |
| 🟢 US-9.1 | 6 | **6** | · | · | · | · | · |
| 🟢 US-9.2 | 3 | **3** | · | · | · | · | · |
| 🟢 US-9.3 | 3 | **3** | · | · | · | · | · |
| 🟢 US-10.1 | 6 | **6** | · | · | · | · | · |
| 🟢 US-10.2 | 4 | **4** | · | · | · | · | · |
| 🟢 US-10.3 | 3 | **3** | · | · | · | · | · |

## Every criterion

| Story | Criterion | What it requires | Plan | Implementation tasks | Test tasks | Proving test | Status |
|---|---|---|---|---|---|---|---|
| US-1.1 | `AC-1.1.1` 🖵 | Strings ordered high-E top to low-E bottom | P-002 | T042, T043, T044, T045, T046, T047, T048, T049, T110, T111, T112 (11/11 done) | T126 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.1 | `AC-1.1.2` 🖵 | Inlay dot markers at standard frets, double at 12 and 24 | P-002 | T042, T043, T044, T045, T046, T047, T048, T049, T110, T111, T112 (11/11 done) | T126 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.1 | `AC-1.1.3` 🖵 | Active notes distinguished by color and shape, not color alone | P-002 | T042, T043, T044, T045, T046, T047, T048, T049, T110, T111, T112 (11/11 done) | T126 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.1 | `AC-1.1.4` 🖵 | Open-string notes shown left of fret 1 past the nut | P-002 | T042, T043, T044, T045, T046, T047, T048, T049, T110, T111, T112 (11/11 done) | T126 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.1 | `AC-1.1.5` 🖵 | Inlay dots anchored to physical fret positions under capo Relative renumbering | P-002 | T042, T043, T044, T045, T046, T047, T048, T049, T110, T111, T112 (11/11 done) | T126 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.1` | Every string retunes and every fretted note recalculates | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.2` | D-Family tunings reflected exactly | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.3` | G-Family tunings reflected exactly | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.4` | C-Family tunings reflected exactly | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.5` | Custom Tuning sets each string's pitch independently | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.2 | `AC-1.2.6` | Enharmonic spelling stays consistent with key/scale context | P-003 | T050, T051, T052, T053, T054 (5/5 done) | T127 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.3 | `AC-1.3.1` 🖵 | Selected root highlighted as root everywhere it appears | P-004 | T055, T056, T057, T058, T117, T118, T119 (7/7 done) | T128 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.3 | `AC-1.3.2` 🖵 | Fixed circle-of-fifths spelling with no manual sharp/flat toggle | P-004 | T055, T056, T057, T058, T117, T118, T119 (7/7 done) | T128 (1/1 done) | `fretboard.test.js`, `theory.test.js` | 🟢 OK |
| US-1.3 | `AC-1.3.3` 🖵 | Selected root button uses the root color-role | P-004 | T055, T056, T057, T058, T117, T118, T119 (7/7 done) | T128 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.4 | `AC-1.4.1` 🖵 | Exactly the scale's semitone-offset notes highlighted | P-005 | T059, T060, T061, T062 (4/4 done) | T129 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.4 | `AC-1.4.2` 🖵 | Highlighted set updates immediately with no stale notes | P-005 | T059, T060, T061, T062 (4/4 done) | T129 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.4 | `AC-1.4.3` 🖵 | Degree labels use the exact formula notation | P-005 | T059, T060, T061, T062 (4/4 done) | T129 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.4 | `AC-1.4.4` | All scales and modes selectable, grouped by category | P-005 | T059, T060, T061, T062 (4/4 done) | T129 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-1.5 | `AC-1.5.1` 🖵 | Diatonic notes colored by degree role, non-diatonic notes uncolored | P-006 | T063, T064, T065, T066, T067, T068, T069, T070 (8/8 done) | T130 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.5 | `AC-1.5.4` 🖵 | Degree labels always relative to the key root | P-006 | T063, T064, T065, T066, T067, T068, T069, T070 (8/8 done) | T130 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.6 | `AC-1.6.1` 🖵 | Base-layer note names always visible | P-007 | T071, T072, T073, T074 (4/4 done) | T131 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.6 | `AC-1.6.2` 🖵 | Notes mode shows letter names in colored markers | P-007 | T071, T072, T073, T074 (4/4 done) | T131 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.6 | `AC-1.6.3` 🖵 | Degrees mode shows scale-degree numbers | P-007 | T071, T072, T073, T074 (4/4 done) | T131 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.6 | `AC-1.6.4` 🖵 | Intervals mode shows interval names relative to root | P-007 | T071, T072, T073, T074 (4/4 done) | T131 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.6 | `AC-1.6.5` 🖵 | Root distinguished by color and secondary indicator in every label mode | P-007 | T071, T072, T073, T074 (4/4 done) | T131 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.1` 🖵 | Default full range N to 24 visible | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.2` 🖵 | Left handle drag narrows the range from below | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.3` 🖵 | Right handle drag narrows the range from above | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.4` 🖵 | Both handles adjusted shows only the selected range | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.5` 🖵 | Handle drag constrained so the range never inverts | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.7 | `AC-1.7.6` 🖵 | Reset control restores the default N-24 view | P-008 | T075, T076, T077, T078, T079 (5/5 done) | T132 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.1` 🖵 | Correct pitch and octave plays from a real guitar sample | P-009 | T080, T081, T082, T083, T084, T085, T086 (7/7 done) | T133 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.2` | Same pitch class sounds distinct at different octaves | P-009 | T080, T081, T082, T083, T084, T085, T086 (7/7 done) | T133 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.3` | Playback works offline after samples are cached | P-009 | T080, T081, T082, T083, T084, T085, T086 (7/7 done) | T133 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.4` | Rapid triggers play cleanly without cutoffs or lag | P-009 | T080, T081, T082, T083, T084, T085, T086 (7/7 done) | T133 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.5` 🖵 | Audio always sounds the true physical pitch under capo | P-009 | T080, T081, T082, T083, T084, T085, T086 (7/7 done) | T133 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.8 | `AC-1.8.6/1` 🖵 | A suspended or interrupted context is resumed, and the resume awaited, before the note plays | P-011 | T136, T140 (2/2 done) | T137, T141 (2/2 done) | `audio.test.js`, `main.test.js` | 🟢 OK |
| US-1.8 | `AC-1.8.6/2` 🖵 | A context that stays stuck after resume is replaced, and the instrument reloads on the replacement | P-011 | T136, T140 (2/2 done) | T137, T141 (2/2 done) | `audio.test.js`, `main.test.js` | 🟢 OK |
| US-1.8 | `AC-1.8.6/3` 🖵 | A context that reports running but whose clock has stopped is replaced, and the instrument reloads on the replacement | P-011 | T136, T140 (2/2 done) | T137, T141 (2/2 done) | `audio.test.js`, `main.test.js` | 🟢 OK |
| US-1.8 | `AC-1.8.7/1` 🖵 | A Reset audio button sits in the footer beside the credit line | P-012 | T142, T146 (2/2 done) | T143, T147 (2/2 done) | `styles.test.js` | 🟢 OK |
| US-1.8 | `AC-1.8.7/2` | Pressing it replaces the context, reloads the instrument, and plays a confirmation note | P-012 | T142, T146 (2/2 done) | T143, T147 (2/2 done) | `audio.test.js`, `main.test.js` | 🟢 OK |
| US-1.8 | `AC-1.8.7/3` | When the replacement's clock still is not running, a message says to quit and reopen the app | P-012 | T142, T146 (2/2 done) | T143, T147 (2/2 done) | `audio.test.js`, `main.test.js` | 🟢 OK |
| US-1.9 | `AC-1.9.1` 🖵 | Capo mutes lower frets and locks the left handle | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.2` 🖵 | Absolute mode shows the true sounding pitch at the capo | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.3` 🖵 | Relative mode shows the open-string name at the capo | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.4` 🖵 | Relative and Absolute labels diverge above the capo | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.5` | Highlighting recalculates on capo change with no stale frets | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.6` 🖵 | Capo 0 makes both modes identical and frees the left handle | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.7` 🖵 | Highlight root unshifted at capo 0 in either mode | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.8` 🖵 | Highlight root unshifted in Absolute mode with capo | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.9` 🖵 | Relative mode shifts the highlight root by plus capo fret | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.10` 🖵 | Diatonic set, triad, toggles, and quality computed against the shifted root | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.11` 🖵 | Playback always sounds the true physical pitch | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.12` 🖵 | Bright notes summary always shows the true root's chord tones | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-1.9 | `AC-1.9.13` 🖵 | Capo indicator visually distinct from the nut | P-010 | T087, T088, T089, T090, T091, T092, T093, T094, T095, T101, T102, T103, T104, T105, T106, T107, T108, T109, T113, T114, T115, T116 (22/22 done) | T134 (1/1 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-2.1 | `AC-2.1.1` 🖵 | Root selector shows C and scale selector shows Ionian on first load | P-101 | T204, T205, T206, T207 (3/4 done) | T201, T202, T203 (3/3 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-2.1 | `AC-2.1.2` 🖵 | Fretboard shows C Ionian highlighted as if manually selected | P-101 | T204, T205, T206, T207 (3/4 done) | T201, T202, T203 (3/3 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-2.1 | `AC-2.1.3` | Changing root or scale after the default load updates the fretboard normally | P-101 | T204, T205, T206, T207 (3/4 done) | T201, T202, T203 (3/3 done) | **none** | 🔴 **CRITICAL** · NO TEST ᵃ |
| US-3.1 | `AC-3.1.1` 🖵 | Chord root dropdown lists all 12 chromatic roots as degrees of the current scale | P-202 | T311 (1/1 done) | T302 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.1 | `AC-3.1.2` 🖵 | Chord quality dropdown offers the full vocabulary | P-201 | T310 (1/1 done) | T301 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.1 | `AC-3.1.3` 🖵 | Selected chord's tones are computed from root + quality | P-201 | T310 (1/1 done) | T301 (1/1 done) | `fretboard.test.js`, `theory.test.js` | 🟢 OK |
| US-3.1 | `AC-3.1.4` 🖵 | Chord selection defaults to the scale root with a diatonic quality | P-203 | T312 (1/1 done) | T303 (1/1 done) | `controls.test.js`, `state.test.js`, `theory.test.js` | 🟢 OK |
| US-3.1 | `AC-3.1.5` | Chord selection persists across reloads | P-203 | T312 (1/1 done) | T303 (1/1 done) | `state.test.js` | 🟢 OK |
| US-3.1 | `AC-3.1.6` | Saved settings from the previous focal-point system load cleanly | P-203 | T312 (1/1 done) | T303 (1/1 done) | `state.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.1` 🖵 | View toggle switches between Scale and Chord views | P-204 | T313 (1/1 done) | T304 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.2` 🖵 | Chord view fully renders only the chord's tones | P-205 | T314 (1/1 done) | T305 (1/1 done) | `fretboard.test.js`, `styles.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.3` 🖵 | Chord view ghosts the remaining scale tones | P-205 | T314 (1/1 done) | T305 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.4` 🖵 | Chord view hides non-scale non-chord notes | P-205 | T314 (1/1 done) | T305 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.5` 🖵 | Scale view is unchanged by chord selection | P-206 | T315 (1/1 done) | T306 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.6` 🖵 | Clicking a note plays its pitch in both views | P-206 | T315 (1/1 done) | T306 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.7` 🖵 | Ghost dots remain non-interactive for selection but stay accessible | P-205 | T314 (1/1 done) | T305 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.8` 🖵 | Chord view shifts with the capo highlight root in Relative mode | P-207 | T316 (1/1 done) | T307 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-3.2 | `AC-3.2.9` 🖵 | Chord summary line names the chord and its tones | P-204 | T313 (1/1 done) | T304 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.3 | `AC-3.3.1` 🖵 | Diatonic chord roots are labelled with case-correct Roman numerals | P-202 | T311 (1/1 done) | T302 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.3 | `AC-3.3.2` 🖵 | Non-diatonic chord roots are labelled as borrowed with a source when one is common | P-202 | T311 (1/1 done) | T302 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.3 | `AC-3.3.3` 🖵 | Non-seven-note scales fall back to degree-only labels | P-202 | T311 (1/1 done) | T302 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-3.4 | `AC-3.4.1` 🖵 | Root control is labelled "Scale Root" and chord picker "Chord Root" | P-204 | T313 (1/1 done) | T304 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-4.1 | `AC-4.1.1` 🖵 | Play button strums the selected chord's tones ascending from its root | P-301 | T410, T411 (2/2 done) | T401 (1/1 done) | `audio.test.js`, `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-4.1 | `AC-4.1.2` | Extended chords voice their extensions above the octave | P-301 | T410, T411 (2/2 done) | T401 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-4.1 | `AC-4.1.3` | Playback is anchored to the true root, unaffected by capo Relative mode | P-302 | T412 (1/1 done) | T402 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-4.1 | `AC-4.1.4` 🖵 | Chord playback only ever fires on the Play gesture | P-302 | T412 (1/1 done) | T402 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-5.1 | `AC-5.1.1` 🖵 | Each degree role has exactly one color, used identically in both views | P-401 | T510 (1/1 done) | T501 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-5.1 | `AC-5.1.2` | Note labels meet WCAG AA contrast on every role color | P-401 | T510 (1/1 done) | T501 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-5.1 | `AC-5.1.3` 🖵 | Chord tones are marked by ring and size, never by a color swap | P-401 | T510 (1/1 done) | T501 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-5.2 | `AC-5.2.1` 🖵 | Wide viewports get compact controls and a fretboard-first layout | P-402 | T511 (1/1 done) | T502 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-5.2 | `AC-5.2.2` 🖵 | Short viewports get compact controls and a fretboard-first layout | P-403 | T523 (1/1 done) | T522 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-5.3 | `AC-5.3.1` 🖵 | Chord picker dropdowns have a bounded width | P-402 | T511 (1/1 done) | T502 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.1/1` | Degree ii of C Ionian yields a minor quality. | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.1/2` | Degree vii of C Ionian yields a diminished quality. | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.1/3` | Every degree of every 7-note scale whose stacked thirds form a major, minor, diminished or augmented triad yields that triad's quality. | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.1/4` | A degree whose stacked thirds form none of those triads takes its closest parallel church mode's triad. | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.2` | A non-diatonic chord root defaults to its borrowed mode's triad | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.3` 🖵 | An explicitly chosen quality survives until the root or key changes | P-502 | T611 (1/1 done) | T602 (1/1 done) | `controls.test.js`, `state.test.js` | 🟢 OK |
| US-6.1 | `AC-6.1.4` | Non-heptatonic scales keep one predictable default | P-501 | T610 (1/1 done) | T601 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-6.2 | `AC-6.2.1` 🖵 | Quality options are marked diatonic or not for the selected chord root | P-503 | T612 (1/1 done) | T603 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-6.2 | `AC-6.2.2` 🖵 | Scales that support no diatonic verdict leave every quality unmarked | P-503 | T612 (1/1 done) | T603 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-6.3 | `AC-6.3.1` 🖵 | A chord entirely inside the key is reported as diatonic | P-504 | T613 (1/1 done) | T604 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-6.3 | `AC-6.3.2` 🖵 | A chord outside the key names the parallel modes that contain it | P-504 | T613 (1/1 done) | T604 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-6.3 | `AC-6.3.3` 🖵 | A chord no parallel mode contains is reported as chromatic | P-504 | T613 (1/1 done) | T604 (1/1 done) | `controls.test.js`, `theory.test.js` | 🟢 OK |
| US-6.4 | `AC-6.4.1` 🖵 | Tapping the slider moves the nearer handle to the tapped fret | P-505 | T614 (1/1 done) | T605 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-6.4 | `AC-6.4.2` 🖵 | A capo-locked left handle is never the one a tap moves | P-505 | T614 (1/1 done) | T605 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-6.4 | `AC-6.4.3` 🖵 | The tap animates, the drag does not | P-505 | T614 (1/1 done) | T605 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-7.1 | `AC-7.1.1/1` 🖵 | Selecting Guitar renders six string rows. | P-601 | T710 (1/1 done) | T701 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-7.1 | `AC-7.1.1/2` 🖵 | Selecting Ukulele renders four string rows. | P-601 | T710 (1/1 done) | T701 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-7.1 | `AC-7.1.2` 🖵 | The tuning selector offers only the selected instrument's tunings | P-602 | T711 (1/1 done) | T702 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-7.1 | `AC-7.1.3` 🖵 | Switching instruments leaves the musical context untouched | P-605 | T714 (1/1 done) | T705 (1/1 done) | `controls.test.js`, `state.test.js` | 🟢 OK |
| US-7.1 | `AC-7.1.4` | The instrument choice survives a reload | P-605 | T714 (1/1 done) | T705 (1/1 done) | `main-instrument.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.1/1` | Standard (high-G) GCEA is G4 C4 E4 A4, string 4 to string 1. | P-603 | T712 (1/1 done) | T703 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.1/2` | Low-G GCEA is G3 C4 E4 A4, string 4 to string 1. | P-603 | T712 (1/1 done) | T703 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.1/3` | Canadian / D tuning ADF#B is A4 D4 F#4 B4, string 4 to string 1. | P-603 | T712 (1/1 done) | T703 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.1/4` | Baritone DGBE is D3 G3 B3 E4, string 4 to string 1. | P-603 | T712 (1/1 done) | T703 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.2` 🖵 | Re-entrant tunings keep physical string order | P-603 | T712 (1/1 done) | T703 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-7.2 | `AC-7.2.3` | Every string sounds and labels at its true octave | P-603 | T712 (1/1 done) | T703 (1/1 done) | `theory.test.js` | 🟢 OK |
| US-7.3 | `AC-7.3.1` 🖵 | The custom-tuning editor shows one row per string of the current instrument | P-604 | T713 (1/1 done) | T704 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-7.3 | `AC-7.3.2` | A custom tuning applies to the instrument it was written for | P-604 | T713 (1/1 done) | T704 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-7.4 | `AC-7.4.1` | Each instrument remembers its own last tuning | P-605 | T714 (1/1 done) | T705 (1/1 done) | `state.test.js` | 🟢 OK |
| US-7.4 | `AC-7.4.2` | Settings saved before this feature load as a guitar in their saved tuning | P-606 | T715 (1/1 done) | T706 (1/1 done) | `state.test.js` | 🟢 OK |
| US-7.4 | `AC-7.4.3` | Saved settings whose string count contradicts their instrument fall back safely | P-606 | T715 (1/1 done) | T706 (1/1 done) | `state.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.1/1` 🖵 | Selecting Piano draws piano keys and no fretboard | P-701 | T810 (1/1 done) | T801 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.1/2` 🖵 | Selecting a stringed instrument after Piano draws the fretboard again | P-701 | T810 (1/1 done) | T801 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.2/1` 🖵 | On the piano the tuning, capo, Absolute/Relative and fret-range controls are hidden and the key-count control is shown | P-702 | T811 (1/1 done) | T802 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.2/2` 🖵 | On a stringed instrument the key-count control is hidden and the tuning, capo, Absolute/Relative and fret-range controls are shown | P-702 | T811 (1/1 done) | T802 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.3` | Stringed-instrument settings survive a trip to the piano | P-702 | T811 (1/1 done) | T802 (1/1 done) | `piano.test.js`, `state.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.4` 🖵 | The capo never shifts the piano's highlighting | P-703 | T812 (1/1 done) | T803 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.1 | `AC-8.1.5` 🖵 | The piano highlights exactly the notes the fretboard highlights | P-701 | T810 (1/1 done) | T801 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.1` 🖵 | The piano defaults to 88 keys from A0 to C8 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/1` 🖵 | 25 keys span C3 to C5 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/2` 🖵 | 37 keys span C3 to C6 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/3` 🖵 | 49 keys span C2 to C6 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/4` 🖵 | 61 keys span C2 to C7 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/5` 🖵 | 76 keys span E1 to G7 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.2/6` 🖵 | 88 keys span A0 to C8 | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.3` 🖵 | The key-count control offers only the standard sizes | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js` | 🟢 OK |
| US-8.2 | `AC-8.2.4` 🖵 | Middle C is marked on every keyboard size | P-704 | T813, T822, T825 (3/3 done) | T804, T821, T824 (3/3 done) | `piano.test.js` | 🟢 OK |
| US-8.3 | `AC-8.3.1` 🖵 | The keyboard uses one row when every white key fits | P-705 | T814 (1/1 done) | T805 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.3 | `AC-8.3.2/1` 🖵 | 88 keys split into A0–B3 on the top row and C4–C8 on the bottom row | P-705 | T814 (1/1 done) | T805 (1/1 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.3 | `AC-8.3.2/2` 🖵 | The two rows together hold every key exactly once, in ascending order | P-705 | T814 (1/1 done) | T805 (1/1 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.3 | `AC-8.3.3` 🖵 | Black keys sit between their neighbouring white keys | P-705 | T814 (1/1 done) | T805 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-8.3 | `AC-8.3.4` 🖵 | The keyboard re-fits when the screen size changes | P-705 | T814 (1/1 done) | T805 (1/1 done) | `main-piano.test.js` | 🟢 OK |
| US-8.4 | `AC-8.4.1` 🖵 | Tapping a key plays its exact pitch with the piano voice | P-706 | T815, T822 (2/2 done) | T806, T821 (2/2 done) | `piano.test.js`, `theory.test.js` | 🟢 OK |
| US-8.4 | `AC-8.4.2` 🖵 | The piano voice is a recorded grand piano, re-pitched to the exact note | P-706 | T815, T822 (2/2 done) | T806, T821 (2/2 done) | `main-piano.test.js` | 🟢 OK |
| US-8.4 | `AC-8.4.3` 🖵 | The chord Play button strikes every chord tone at once on the piano | P-706 | T815, T822 (2/2 done) | T806, T821 (2/2 done) | `piano.test.js` | 🟢 OK |
| US-8.4 | `AC-8.4.4` 🖵 | Stringed instruments keep the guitar sample | P-706 | T815, T822 (2/2 done) | T806, T821 (2/2 done) | `piano.test.js` | 🟢 OK |
| US-8.5 | `AC-8.5.1` | The piano and its key count survive a reload | P-707 | T816 (1/1 done) | T807 (1/1 done) | `main-piano.test.js` | 🟢 OK |
| US-8.5 | `AC-8.5.2` | Settings saved before this feature load unchanged with 88 keys | P-707 | T816 (1/1 done) | T807 (1/1 done) | `state.test.js` | 🟢 OK |
| US-8.5 | `AC-8.5.3` | Saved settings with an impossible key count fall back safely | P-707 | T816 (1/1 done) | T807 (1/1 done) | `state.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.1` | A scale note's key takes its marker's colour | P-801 | T904 (1/1 done) | T901 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.2` | White keys take a light tint and black keys a deep shade | P-801 | T904 (1/1 done) | T901 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.3` | Keys outside the scale stay plain | P-801 | T904 (1/1 done) | T901 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.4/1` 🖵 | Chord tones carry the full tint in Chord view | P-801 | T904 (1/1 done) | T901 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.4/2` 🖵 | Ghost scale notes carry a fainter tint in Chord view | P-801 | T904 (1/1 done) | T901 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.1 | `AC-9.1.4/3` 🖵 | Keys whose notes Chord view hides stay plain | P-801 | T904 (1/1 done) | T901 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.2 | `AC-9.2.1` 🖵 | A Key colours toggle appears only on the piano | P-802 | T905 (1/1 done) | T902 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.2 | `AC-9.2.2` | Turning key colours off restores plain keys | P-802 | T905 (1/1 done) | T902 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-9.2 | `AC-9.2.3` 🖵 | Key colours start on | P-802 | T905 (1/1 done) | T902 (1/1 done) | `piano.test.js`, `state.test.js` | 🟢 OK |
| US-9.3 | `AC-9.3.1` | The key colours choice survives a reload | P-803 | T906 (1/1 done) | T903 (1/1 done) | `main-piano.test.js` | 🟢 OK |
| US-9.3 | `AC-9.3.2` | Settings saved before this feature load unchanged with key colours on | P-803 | T906 (1/1 done) | T903 (1/1 done) | `state.test.js` | 🟢 OK |
| US-9.3 | `AC-9.3.3` | A saved key colours value that is neither on nor off falls back safely | P-803 | T906 (1/1 done) | T903 (1/1 done) | `state.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.1` 🖵 | Scale notes outside the chord become labelled extension markers | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.2` 🖵 | Only notes of the key become extensions | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.3` | Extension markers are smaller and gray | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `styles.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.4` 🖵 | Extensions follow the capo highlight root in Relative mode | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.5` | Extension markers stay playable and are announced as extensions | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-10.1 | `AC-10.1.6` 🖵 | The piano shows extensions on its keys | P-901 | T1004 (1/1 done) | T1001 (1/1 done) | `piano.test.js` | 🟢 OK |
| US-10.2 | `AC-10.2.1` 🖵 | A Show extensions toggle appears with the chord controls in Chord view | P-902 | T1005 (1/1 done) | T1002 (1/1 done) | `controls.test.js` | 🟢 OK |
| US-10.2 | `AC-10.2.2` 🖵 | Turning extensions off restores the faint unlabelled dots | P-902 | T1005 (1/1 done) | T1002 (1/1 done) | `controls.test.js`, `fretboard.test.js` | 🟢 OK |
| US-10.2 | `AC-10.2.3` 🖵 | Show extensions starts on | P-902 | T1005 (1/1 done) | T1002 (1/1 done) | `controls.test.js`, `state.test.js` | 🟢 OK |
| US-10.2 | `AC-10.2.4` 🖵 | Scale view is unchanged by the Show extensions choice | P-902 | T1005 (1/1 done) | T1002 (1/1 done) | `fretboard.test.js` | 🟢 OK |
| US-10.3 | `AC-10.3.1` 🖵 | The Show extensions choice survives a reload | P-903 | T1006 (1/1 done) | T1003 (1/1 done) | `main-piano.test.js` | 🟢 OK |
| US-10.3 | `AC-10.3.2` 🖵 | Settings saved before this feature load unchanged with extensions on | P-903 | T1006 (1/1 done) | T1003 (1/1 done) | `controls.test.js`, `state.test.js` | 🟢 OK |
| US-10.3 | `AC-10.3.3` 🖵 | A saved Show extensions value that is neither on nor off falls back safely | P-903 | T1006 (1/1 done) | T1003 (1/1 done) | `controls.test.js`, `state.test.js` | 🟢 OK |
