# Feature Specification: Chord Extensions

**Feature Branch**: `claude/trusting-brown-1bd21t`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Let's say I pick a chord quality of major or minor. I'd
really like to be able to see what all the other extensions are on the chord — there's a
sus2, a sus4, sometimes a 7, a major 7, depending on what's diatonic. Whatever's diatonic
to the key, I want to see those. They should have gray circles — dark gray with light gray
text and a border that's another shade of gray, because I don't want it to totally
distract me — and maybe a little smaller than the circles for the actual chord tones. If
I picked a key of C major and put a D major down, the only notes it would show would be
other notes that are actually diatonic to the key of C major."

Clarified with the maintainer before specification:

- **Relation to today's ghost dots**: Chord view already marks these same notes — the
  scale's notes that are not in the chord — as faint unlabelled dots (feature 003,
  AC-3.2.3). The maintainer chose a **toggle**: "Show extensions" On gives the labelled
  gray circles, Off gives back today's faint dots.
- **What the label says**: whatever the label setting says (note names, degrees or
  intervals), exactly as a chord tone is labelled — not a chord-relative name such as
  "sus2".
- **Scope**: every chord quality, every instrument (guitar, ukulele, piano).
- **Default**: the toggle starts On, for first visits and for settings saved earlier.
  Remembering it needs a settings format upgrade (schemaVersion 5 → 6); the maintainer was
  told it cannot be undone by a later commit.

Landing mode: Auto. Shipped alongside a dated revision of feature 003's AC-3.2.3, which
now describes Chord view with Show extensions off.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the key's other notes around the chord (Priority: P1)

In Chord view the guitarist sees the selected chord lit up as before. Around it, every
other note of the key appears as a smaller gray circle carrying its label, so they can see
where the second, the fourth, the sixth and the seventh sit next to the chord shape — the
notes that make the chord a sus2, a sus4, a 6 or a maj7 — without those notes competing
with the chord itself. Notes outside the key never appear, whatever the chord.

**Why this priority**: It is the feature the maintainer asked for.

**Independent Test**: Key of D Ionian, D major chord, Chord view, extensions on; verify D,
F# and A are full chord tones and E, G, B and C# are smaller gray labelled circles. Key of
C Ionian with a D major chord; verify F# is a full chord tone and the gray circles are
exactly C, E, F, G and B.

**Acceptance Scenarios**:

- **AC-10.1.1** — Scale notes outside the chord become labelled extension markers

  **Given** Chord view is active and Show extensions is on, **When** the fretboard
  renders, **Then** every position whose note is in the scale but not in the selected
  chord is an extension marker carrying the label the current label setting gives it
  (note name, degree or interval) — and this holds for every chord quality.

- **AC-10.1.2** — Only notes of the key become extensions

  **Given** Chord view with Show extensions on and a chord that is not diatonic to the key
  (D major in C Ionian), **When** the fretboard renders, **Then** the chord's own tones
  render fully even when outside the key (F#), the extension markers are exactly the
  key's notes that are not chord tones (C, E, F, G, B), and every other note stays hidden.

- **AC-10.1.3** — Extension markers are smaller and gray

  **Given** an extension marker, **When** it is drawn, **Then** its circle is smaller than
  a chord tone's circle, filled dark gray, bordered in a second shade of gray and labelled
  in a light gray — three distinct grays, defined centrally, with the label readable
  against the fill.

- **AC-10.1.4** — Extensions follow the capo highlight root in Relative mode

  **Given** a capo is set, Relative labelling is active and Show extensions is on,
  **When** Chord view renders, **Then** the extension markers are the notes of the
  shifted scale that are not tones of the shifted chord (feature 001 Story 9 binding
  rule).

- **AC-10.1.5** — Extension markers stay playable and are announced as extensions

  **Given** an extension marker on a playable position, **When** it is examined and
  clicked, **Then** it is in the tab order, its accessible name says it is an extension,
  and clicking it plays its true sounding pitch.

- **AC-10.1.6** — The piano shows extensions on its keys

  **Given** the piano in Chord view with Show extensions on, **When** it is drawn,
  **Then** every key whose note is in the scale but not in the chord carries a labelled
  extension marker, and keys outside the scale and the chord carry none.

---

### User Story 2 - Turn extensions on and off (Priority: P1)

A "Show extensions" On/Off control sits with the chord controls while Chord view is
active. Off gives back exactly the Chord view of feature 003: faint unlabelled dots.

**Why this priority**: The maintainer chose a toggle over replacing the ghost dots.

**Independent Test**: Switch to Chord view; verify a Show extensions control appears, set
On. Turn it off; verify the gray circles become faint unlabelled dots. Switch to Scale
view; verify the control is gone and the board is the ordinary scale rendering.

**Acceptance Scenarios**:

- **AC-10.2.1** — A Show extensions toggle appears with the chord controls in Chord view

  **Given** the chord controls, **When** Chord view is active, **Then** a "Show
  extensions" control offering On and Off is shown with the current choice pressed;
  **When** Scale view is active, **Then** it is not shown.

- **AC-10.2.2** — Turning extensions off restores the faint unlabelled dots

  **Given** Chord view with extension markers showing, **When** Off is chosen, **Then** no
  position is an extension marker and the scale's non-chord notes are faint unlabelled
  ghost dots (AC-3.2.3), with chord tones and hidden notes unchanged; **When** On is
  chosen again, **Then** the extension markers return.

- **AC-10.2.3** — Show extensions starts on

  **Given** a first visit with no saved settings, **When** Chord view is shown, **Then**
  Show extensions is on.

- **AC-10.2.4** — Scale view is unchanged by the Show extensions choice

  **Given** Scale view is active, **When** Show extensions is on or off, **Then** the
  fretboard is the same full scale rendering and no position is an extension marker.

---

### User Story 3 - Keep the choice (Priority: P2)

The choice sticks across reloads, and settings saved before this feature still load.

**Why this priority**: Every setting in the app persists; it follows from the stories
above.

**Independent Test**: Turn Show extensions off, reload; verify it is still off.

**Acceptance Scenarios**:

- **AC-10.3.1** — The Show extensions choice survives a reload

  **Given** Show extensions has been turned off (or on), **When** the app is reloaded,
  **Then** Chord view reopens with the same choice.

- **AC-10.3.2** — Settings saved before this feature load unchanged with extensions on

  **Given** settings saved by an earlier version, **When** the app loads them, **Then**
  every earlier setting is kept and Show extensions is on.

- **AC-10.3.3** — A saved Show extensions value that is neither on nor off falls back safely

  **Given** saved settings whose Show extensions value is not on or off, **When** the app
  loads, **Then** it starts from the defaults rather than failing, as for any other
  corrupt setting.

---

### Edge Cases

- "(No scale)": no note is in a scale, so there are no extensions; Chord view shows the
  chord alone, as today.
- A chord that uses every note of the scale (a 13th chord on a pentatonic root, say)
  leaves no extensions.
- A muted position behind a capo keeps its muted look; an extension there is not playable.
- On the piano, an extension's key keeps the fainter key tint of feature 009 (AC-9.1.4/2)
  when key colours are on: the gray marker sits on the faintly tinted key.
- The choice is kept while Scale view is shown, like the chord selection itself.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-801**: In Chord view with Show extensions on, every position whose note is in the
  scale but not in the selected chord MUST render as an extension marker, labelled by the
  current label setting; membership MUST be read from the same highlight rules that
  decide chord tones and ghosts (feature 003 FR-104, feature 008 FR-604), on every
  instrument and under the capo binding rule.
- **FR-802**: Notes outside both the scale and the chord MUST stay hidden; chord tones
  MUST render exactly as before.
- **FR-803**: An extension marker MUST be smaller than a chord tone's marker and drawn in
  three centrally defined grays (fill, border, label), the label meeting 4.5:1 contrast
  against the fill.
- **FR-804**: Extension markers MUST stay focusable and clickable for audio, with an
  accessible name that says "extension".
- **FR-805**: A "Show extensions" On/Off control MUST be shown with the chord controls in
  Chord view only.
- **FR-806**: With Show extensions off, Chord view MUST look exactly as it did before this
  feature; Scale view MUST be unaffected by the choice.
- **FR-807**: The choice MUST default to On, persist across reloads, and be added to
  saved settings by a versioned migration (schemaVersion 5 → 6) that keeps every other
  setting; an invalid stored value MUST fall back to defaults.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-801**: In D Ionian with a D major chord, exactly four pitch classes (E, G, B, C#)
  show as extensions; in C Ionian with a D major chord, exactly five (C, E, F, G, B) and
  F# is a full chord tone.
- **SC-802**: One interaction (Off) returns Chord view to its earlier look.
- **SC-803**: The choice survives a reload, verified by automated test.
- **SC-804**: All existing suites pass — no regressions in Scale view, in Chord view's
  chord tones, or on the piano's key colours.

## Key Entities

- **Show extensions setting**: on or off, default on; one per app, not per instrument.
- **Extension marker**: a scale note outside the selected chord, drawn in Chord view when
  the setting is on.

## Assumptions

- "Extensions" means the key's notes that are not in the chord. The maintainer's examples
  (sus2, sus4, 7, maj7) are what those notes become against the chord; naming them that
  way on the marker was offered and declined in favour of the ordinary label setting.
- The exact grays and sizes are a matter of taste, tuned in the plan and open to
  adjustment after the maintainer has played with them.
- The toggle's wording is "Show extensions" with On/Off buttons, matching the app's other
  two-way toggles.
