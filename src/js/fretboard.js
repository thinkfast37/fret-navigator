// Inline SVG construction + per-note attribute/class updates driven by state.
// Visual state is a pure function of the current app state (constitution Principle II).

import * as theory from "./theory.js";
import * as audio from "./audio.js";
import * as keyboard from "./keyboard.js";

const ALL_ROLE_IDS = ["1", "b2", "2", "b3", "3", "4", "4s5b", "5", "b6", "6", "b7", "7"];

// Feature 007, FR-501/FR-509 (AC-7.1.1): string count is a property of the selected
// instrument, not a constant. `stringCount` is set from the instrument on every render
// and the skeleton is rebuilt whenever it changes.
const DEFAULT_STRING_COUNT = theory.getInstrument(theory.DEFAULT_INSTRUMENT_ID).stringCount;
let stringCount = DEFAULT_STRING_COUNT;
const FRET_COUNT = 24; // frets 1-24; fret 0 is the open string
const MARGIN = 24;
const OPEN_COL_WIDTH = 56;
const FRET_COL_WIDTH = 44;
const ROW_HEIGHT = 48; // feature 005: taller rows so the width-capped board uses more height on big screens
const NOTE_RADIUS = 14;

const SINGLE_DOT_FRETS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
const DOUBLE_DOT_FRETS = new Set([12, 24]);
const MARKER_FRETS = new Set([...SINGLE_DOT_FRETS, ...DOUBLE_DOT_FRETS]);

// Total rendered size stays fixed regardless of the visible fret range
// (FR-043, UAT round 1 section C1). Height follows the instrument's string count
// (feature 007, FR-501) — a four-string ukulele board is two rows shorter.
const svgWidth = MARGIN * 2 + OPEN_COL_WIDTH + FRET_COUNT * FRET_COL_WIDTH;
function boardHeight() {
  return MARGIN * 2 + stringCount * ROW_HEIGHT;
}

let initialized = false;
let backgroundGroup = null;
let fretNumbersTopGroup = null;
let fretNumbersBottomGroup = null;
const noteElements = new Map(); // "s{stringIndex}-f{fret}" -> { g, circle, text }

function stringY(stringIndex) {
  return MARGIN + stringIndex * ROW_HEIGHT + ROW_HEIGHT / 2;
}

// Implements FR-043 (UAT round 1 section C1): recompute fret-wire/note x
// positions from the CURRENT visible fret range on every render, so fret
// spacing scales inversely with the number of visible frets while total
// width stays fixed - overrides the original "visibility only" simplification.
function computeLayout(fretRange) {
  const { lowerBound, upperBound } = fretRange;
  const showOpenColumn = lowerBound === 0;
  const firstFret = showOpenColumn ? 1 : lowerBound;
  const lastFret = Math.max(upperBound, firstFret - 1);
  const visibleFrettedCount = Math.max(0, lastFret - firstFret + 1);
  const openWidth = showOpenColumn ? OPEN_COL_WIDTH : 0;
  const availableWidth = svgWidth - MARGIN * 2 - openWidth;
  const colWidth = visibleFrettedCount > 0 ? availableWidth / visibleFrettedCount : availableWidth;

  // wireX(f): x position of the fret-wire marking the END of fret f (f=0 is
  // the nut when the open column is shown, or the boundary before the first
  // visible fret otherwise). noteX(f): center of fret f's cell.
  function wireX(f) {
    return MARGIN + openWidth + (f - (firstFret - 1)) * colWidth;
  }
  function noteX(fret) {
    if (fret === 0) return MARGIN + OPEN_COL_WIDTH / 2;
    return wireX(fret - 1) + colWidth / 2;
  }

  return { showOpenColumn, firstFret, lastFret, wireX, noteX };
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

// The literal Story-3-selected root's semitone - the TRUE root, always
// unshifted regardless of capo position or Absolute/Relative mode. Audio
// (noteAt) and the "Bright notes" text summary MUST use this value, never
// getHighlightRootSemitone below (FR-048). Returns null when no root is
// selected yet.
export function getEffectiveRootSemitone(appState) {
  if (!appState.root) return null;
  return theory.rootLetterToSemitone(appState.root);
}

// Implements Story 9, FR-047 (UAT round 2 section A, corrects the earlier
// "never shifts" rule from UAT round 1 section A): the root used for
// ON-FRETBOARD highlighting only - the root marker, diatonic set, degree
// roles/labels, interval labels, and chord-tone/bright-set membership. Shifts
// by +capoFret only when a capo is active AND Relative label mode is
// selected. Audio and the "Bright notes" text summary must keep using
// getEffectiveRootSemitone (true root) instead - see FR-048.
// Feature 008, FR-603 (AC-8.1.4): a capo only exists on a stringed instrument — on the
// piano the highlight root is the true root, whatever capo the guitar has saved.
export function getHighlightRootSemitone(appState) {
  const trueRoot = getEffectiveRootSemitone(appState);
  if (trueRoot === null) return null;
  const capoFret = theory.getInstrument(appState.instrument).kind === "stringed" ? appState.capoFret : 0;
  return theory.getHighlightRootSemitone(trueRoot, capoFret, appState.capoLabelMode);
}

// Implements feature 003, FR-103/FR-108: the selected chord's absolute
// pitch-class set for ON-FRETBOARD rendering. Anchored to the HIGHLIGHT root
// (capo binding rule: shifts with capo+Relative exactly like the diatonic
// set). The chord summary text (controls.js) must instead run the same
// arithmetic on getEffectiveRootSemitone (true root) - the FR-047/FR-048
// split of feature 001.
export function computeChordToneSet(appState) {
  const highlightRoot = getHighlightRootSemitone(appState);
  if (highlightRoot === null) return new Set();
  return new Set(
    theory.computeChordTones(mod12(highlightRoot + appState.chordRootOffset), appState.chordQualityId)
  );
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  return el;
}

// Every fret click/tap plays its true sounding pitch (FR-028) and does
// nothing else - the focal-point selection that used to live here is
// superseded by feature 003's chord picker (AC-3.2.6). Frets muted by an
// active capo (below it) are fully inert (FR-033).
function onNoteActivated(g) {
  if (g.dataset.isPlayable === "false") return;
  audio.play(Number(g.dataset.midiNote));
}

// Feature 007, FR-507: the tuning is the one remembered for the SELECTED instrument, and
// falls back to that instrument's own default rather than to the guitar's.
function resolveTuning(state) {
  const instrument = theory.getInstrument(state.instrument);
  const tuning = state.tunings[instrument.id];
  if (tuning.presetId === "custom") {
    return {
      id: "custom",
      openPitchClasses: tuning.customOpenPitchClasses,
      openOctaves: tuning.customOpenOctaves,
    };
  }
  return (
    theory.TUNINGS.find((t) => t.id === tuning.presetId) ||
    theory.TUNINGS.find((t) => t.id === instrument.defaultTuningId)
  );
}

// Runs once: static structure only (viewBox, empty background/fret-number
// groups, and the 150 note elements + their event handlers). Geometry
// (positions, wires, dots, fret numbers) is filled in per-render by
// renderBackground()/renderFretNumbers()/updateNotes() since it now depends
// on the current fret range (FR-043).
function buildSkeleton() {
  const svg = document.getElementById("fretboard");
  svg.setAttribute("viewBox", `0 0 ${svgWidth} ${boardHeight()}`);
  svg.setAttribute("aria-label", "Fretboard");
  svg.textContent = "";
  delete svg.dataset.layout; // feature 008: the keyboard's layout is gone

  backgroundGroup = svgEl("g", { class: "fretboard-background" });
  svg.appendChild(backgroundGroup);

  fretNumbersTopGroup = svgEl("g", { class: "fret-numbers fret-numbers-top" });
  fretNumbersBottomGroup = svgEl("g", { class: "fret-numbers fret-numbers-bottom" });
  svg.appendChild(fretNumbersTopGroup);
  svg.appendChild(fretNumbersBottomGroup);

  // Note groups: one per string x fret (0-24)
  const notesLayer = svgEl("g", { class: "notes-layer" });
  svg.appendChild(notesLayer);

  for (let s = 0; s < stringCount; s++) {
    for (let f = 0; f <= FRET_COUNT; f++) {
      const key = `s${s}-f${f}`;
      const g = svgEl("g", {
        class: f === 0 ? "note open-string" : "note",
        id: `note-${key}`,
        "data-string": s,
        "data-fret": f,
        tabindex: "0",
        role: "button",
      });
      const circle = svgEl("circle", { class: "note-marker", cx: 0, cy: 0, r: NOTE_RADIUS });
      const text = svgEl("text", { class: "note-label", x: 0, y: 0 });
      g.appendChild(circle);
      g.appendChild(text);
      notesLayer.appendChild(g);
      noteElements.set(key, { g, circle, text });

      const activate = () => onNoteActivated(g);
      g.addEventListener("click", activate);
      g.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    }
  }
}

// Implements FR-043 (UAT round 1 section C1): rebuilds string lines, the
// nut/fret wires, and inlay dots for the current visible range on every
// render (their count and position change with the range).
function renderBackground(appState, layout) {
  backgroundGroup.textContent = "";
  const { showOpenColumn, firstFret, lastFret, wireX, noteX } = layout;

  for (let s = 0; s < stringCount; s++) {
    const y = stringY(s);
    backgroundGroup.appendChild(
      svgEl("line", {
        class: "string-line",
        x1: MARGIN + (showOpenColumn ? OPEN_COL_WIDTH : 0),
        y1: y,
        x2: svgWidth - MARGIN,
        y2: y,
      })
    );
  }

  // Wires from the boundary before firstFret through lastFret. When the
  // open column is shown, the boundary wire (f=0) is the thick nut line;
  // when a capo is active (FR-035), the wire at the END of the capo fret's
  // cell renders as a distinct capo-position indicator (FR-050, UAT round 2
  // sections C and follow-up): the capo-fret cell holds the notes that now
  // sound as open strings, so the capo bar sits to their RIGHT, exactly
  // where the physical capo clamps against the fret wire - never confusable
  // with the true nut. Other wires are plain fret-lines.
  for (let f = firstFret - 1; f <= lastFret; f++) {
    const x = wireX(f);
    const isNut = showOpenColumn && f === 0;
    const isCapoLine = !isNut && appState.capoFret > 0 && f === appState.capoFret;
    backgroundGroup.appendChild(
      svgEl("line", {
        class: isNut ? "nut-line" : isCapoLine ? "capo-line" : "fret-line",
        x1: x,
        y1: MARGIN,
        x2: x,
        y2: boardHeight() - MARGIN,
      })
    );
  }

  // Inlay markers, centered vertically between string rows, only for
  // standard marker frets currently within the visible range.
  const midY = MARGIN + (stringCount * ROW_HEIGHT) / 2;
  const thirdY1 = MARGIN + (stringCount * ROW_HEIGHT) / 3;
  const thirdY2 = MARGIN + (2 * stringCount * ROW_HEIGHT) / 3;
  for (let f = firstFret; f <= lastFret; f++) {
    if (!MARKER_FRETS.has(f)) continue;
    const cx = noteX(f);
    if (DOUBLE_DOT_FRETS.has(f)) {
      backgroundGroup.appendChild(svgEl("circle", { class: "inlay-dot", cx, cy: thirdY1, r: 5 }));
      backgroundGroup.appendChild(svgEl("circle", { class: "inlay-dot", cx, cy: thirdY2, r: 5 }));
    } else {
      backgroundGroup.appendChild(svgEl("circle", { class: "inlay-dot", cx, cy: midY, r: 5 }));
    }
  }
}

// Implements FR-046 (UAT round 1 sections C5/E): fret-position-number labels
// at standard marker positions, top and bottom, following the same
// Absolute/Relative convention as note names (physicalFret - capoFret in
// Relative mode, via the same arithmetic as getRelativeLabelSemitone, with
// no note-name conversion step).
function renderFretNumbers(appState, layout) {
  fretNumbersTopGroup.textContent = "";
  fretNumbersBottomGroup.textContent = "";
  const { firstFret, lastFret, noteX } = layout;
  const isRelative = appState.capoFret > 0 && appState.capoLabelMode === "relative";
  const topY = MARGIN - 10;
  const bottomY = boardHeight() - MARGIN + 12;

  for (let f = firstFret; f <= lastFret; f++) {
    if (!MARKER_FRETS.has(f)) continue;
    const displayNumber = isRelative ? theory.getRelativeLabelSemitone(f, appState.capoFret) : f;
    const cx = noteX(f);

    const topText = svgEl("text", { class: "fret-number", x: cx, y: topY });
    topText.textContent = String(displayNumber);
    fretNumbersTopGroup.appendChild(topText);

    const bottomText = svgEl("text", { class: "fret-number", x: cx, y: bottomY });
    bottomText.textContent = String(displayNumber);
    fretNumbersBottomGroup.appendChild(bottomText);
  }
}

function effectiveKeyContext(state) {
  return {
    root: state.root || "C",
    accidentalPreference: state.accidentalPreference,
    scaleId: state.scaleId || "ionian",
  };
}

// Implements feature 008, FR-604: the highlight inputs shared by the fretboard and the
// keyboard, computed once per render.
//
// Diatonic set, degree-role assignment, and chord-tone/focal membership for ON-FRETBOARD
// rendering all key off the HIGHLIGHT root (UAT round 2 section A, FR-047) - which shifts
// by +capoFret only when a capo is active AND Relative label mode is selected. Audio (via
// dataset.midiNote from theory.noteAt) and the "Bright notes" text summary (controls.js)
// never use this value - they stay anchored to the true root (FR-048).
function highlightContext(state) {
  const rootSemitone = getHighlightRootSemitone(state);
  // Feature 003 (FR-104): Chord view partitions every note into exactly one
  // of chord-tone (full), ghost (in scale, unlabelled), or hidden.
  const isChordView = state.viewMode === "chord";
  return {
    state,
    keyContext: effectiveKeyContext(state),
    rootSemitone,
    diatonicSemitones:
      rootSemitone !== null && state.scaleId ? theory.getDiatonicSemitones(rootSemitone, state.scaleId) : new Set(),
    isChordView,
    chordToneSet: isChordView ? computeChordToneSet(state) : new Set(),
  };
}

// Implements feature 008, FR-604 (AC-8.1.5): everything a note shows, from its pitch
// class alone, so a fret and a piano key of the same pitch class always agree.
// `nameSemitone` is the pitch class to SPELL, which differs only for Relative-mode note
// names on the fretboard.
function describePitchClass(ctx, pitchClassSemitone, nameSemitone = pitchClassSemitone) {
  const { state, keyContext, rootSemitone, diatonicSemitones, isChordView, chordToneSet } = ctx;
  const isRoot = rootSemitone !== null && pitchClassSemitone === rootSemitone;
  const isDiatonic = diatonicSemitones.has(pitchClassSemitone);
  const semitoneFromRoot = rootSemitone !== null ? mod12(pitchClassSemitone - rootSemitone) : null;
  const isChordTone = isChordView && chordToneSet.has(pitchClassSemitone);
  const noteName = theory.spellPitchClass(nameSemitone, keyContext);

  let label = noteName; // base layer: note name, always shown for non-diatonic notes
  if (isDiatonic && state.labelMode === "degrees") {
    label = theory.getDegreeLabel(semitoneFromRoot, state.scaleId);
  } else if (isDiatonic && state.labelMode === "intervals") {
    label = theory.getIntervalLabel(semitoneFromRoot);
  }

  // Feature 010 (FR-801, R-1001): an extension is a ghost that is shown — the same
  // membership, drawn as a labelled gray marker when Show extensions is on.
  const isGhost = isChordView && !isChordTone && isDiatonic;

  return {
    isRoot,
    isDiatonic,
    isChordTone,
    isGhost,
    isExtension: isGhost && state.showExtensions === true,
    isChordHidden: isChordView && !isChordTone && !isDiatonic,
    roleId: isDiatonic ? theory.getDegreeRole(semitoneFromRoot).colorRoleId : null,
    noteName,
    label,
  };
}

// Implements feature 008, FR-604: the classes and label one note element carries.
function applyNoteState(g, text, d) {
  g.classList.toggle("is-root", d.isRoot);
  g.classList.toggle("is-diatonic", d.isDiatonic);
  g.classList.toggle("is-chord-tone", d.isChordTone);
  g.classList.toggle("is-ghost", d.isGhost);
  g.classList.toggle("is-extension", d.isExtension);
  g.classList.toggle("chord-hidden", d.isChordHidden);
  for (const roleId of ALL_ROLE_IDS) g.classList.remove(`role-${roleId}`);
  if (d.roleId) g.classList.add(`role-${d.roleId}`);
  // Plain ghosts render as unlabelled faint dots (AC-3.2.3); the missing label
  // doubles as their non-color distinguisher (FR-111). An extension keeps the
  // label its label setting gives it (AC-10.1.1).
  text.textContent = d.isGhost && !d.isExtension ? "" : d.label;
}

function updateNotes(state, layout) {
  const tuning = resolveTuning(state);
  const ctx = highlightContext(state);
  const isRelativeLabelMode = state.capoFret > 0 && state.capoLabelMode === "relative";

  for (let s = 0; s < stringCount; s++) {
    for (let f = 0; f <= FRET_COUNT; f++) {
      const key = `s${s}-f${f}`;
      const { g, circle, text } = noteElements.get(key);
      const { midiNote, pitchClassSemitone } = theory.noteAt(tuning, s, f);
      const isPlayable = theory.isFretPlayable(f, state.capoFret);

      // Implements FR-043 (UAT round 1 section C1): reposition per render
      // from the current range's layout, since fret spacing is now dynamic.
      const cx = layout.noteX(f);
      const cy = stringY(s);
      circle.setAttribute("cx", cx);
      circle.setAttribute("cy", cy);
      text.setAttribute("x", cx);
      text.setAttribute("y", cy);

      // Relative-mode note NAMES are a distinct computation from the
      // diatonic/degree-role layer: the string's own static open
      // pitch class + (fret - capoFret), never a capo-raised pitch.
      let nameSemitone = pitchClassSemitone;
      if (isRelativeLabelMode) {
        const openSemitone = theory.noteAt(tuning, s, 0).pitchClassSemitone;
        nameSemitone = mod12(openSemitone + theory.getRelativeLabelSemitone(f, state.capoFret));
      }
      const d = describePitchClass(ctx, pitchClassSemitone, nameSemitone);

      const isVisibleInRange = f >= state.fretRange.lowerBound && f <= state.fretRange.upperBound;

      applyNoteState(g, text, d);
      g.classList.toggle("is-muted", !isPlayable);
      g.classList.toggle("fret-hidden", !isVisibleInRange);
      // Hidden chord-view notes leave the tab order entirely (AC-3.2.7);
      // ghosts stay reachable for audio.
      g.setAttribute("tabindex", isVisibleInRange && isPlayable && !d.isChordHidden ? "0" : "-1");

      g.setAttribute(
        "aria-label",
        `${d.label}${d.isRoot ? ", root" : ""}${d.isChordTone ? ", chord tone" : d.isExtension ? ", extension" : d.isDiatonic ? ", in scale" : ""}${isPlayable ? "" : ", muted"}, fret ${f === 0 ? "open" : f}, string ${s + 1}`
      );
      g.dataset.midiNote = midiNote;
      g.dataset.pitchClassSemitone = pitchClassSemitone;
      g.dataset.isPlayable = isPlayable;
    }
  }
}

const afterRenderHooks = [];

// Implements Story 5/7, FR-021/FR-025: post-render hook so dependent UI stays in sync
// Lets controls.js keep dependent UI (e.g. the chord-info panel) in sync with
// every render, including ones triggered by fretboard.js's own note clicks,
// without fretboard.js importing controls.js (avoids a circular import).
export function onAfterRender(fn) {
  afterRenderHooks.push(fn);
}

// Implements Story 1, FR-001/FR-002/FR-003/FR-004, FR-043, FR-046: pure state -> fretboard render
export function render(appState) {
  // Feature 008 (FR-601, AC-8.1.1): a keyboard instrument draws the piano into the same
  // board, with this module's highlight rules; the fretboard skeleton is rebuilt when a
  // stringed instrument comes back.
  const instrument = theory.getInstrument(appState.instrument);
  if (instrument.kind === "keyboard") {
    initialized = false;
    const ctx = highlightContext(appState);
    keyboard.render(appState, { describe: (pc) => describePitchClass(ctx, pc), applyNoteState });
    for (const fn of afterRenderHooks) fn(appState);
    return;
  }
  // Feature 007 (AC-7.1.1): switching instrument changes how many string rows exist, so
  // the skeleton — one note element per string × fret — is rebuilt when the count moves.
  const nextStringCount = instrument.stringCount;
  if (!initialized || nextStringCount !== stringCount) {
    stringCount = nextStringCount;
    noteElements.clear();
    buildSkeleton();
    initialized = true;
  }
  const layout = computeLayout(appState.fretRange);
  renderBackground(appState, layout);
  renderFretNumbers(appState, layout);
  updateNotes(appState, layout);
  for (const fn of afterRenderHooks) fn(appState);
}
