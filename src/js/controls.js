// UI event wiring: selectors, slider, capo control, label-mode toggle, focal-point clicks.

import * as theory from "./theory.js";
import * as state from "./state.js";
import * as fretboard from "./fretboard.js";
import * as audio from "./audio.js";

// Feature 007, FR-502 (AC-7.1.2): group order for the guitar's library; any group an
// instrument declares that is not listed here follows in library order.
const GROUP_ORDER = ["Standard", "D-Family", "G-Family", "C-Family"];

function currentInstrument() {
  return theory.getInstrument(state.getState().instrument);
}

// Feature 007, FR-502: the selected instrument's groups, preferred order first.
function groupOrderFor(instrumentId) {
  const groups = theory.tuningGroupsForInstrument(instrumentId);
  const preferred = GROUP_ORDER.filter((g) => groups.includes(g));
  return [...preferred, ...groups.filter((g) => !preferred.includes(g))];
}
const CHROMATIC_PITCH_CLASSES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function rerender() {
  fretboard.render(state.getState());
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) node.appendChild(child);
  return node;
}

// Implements E1 (UAT round 1): a visible label heading every control, on top
// of whatever aria-label already exists on the interactive element itself.
function controlLabel(text) {
  return el("span", { class: "control-label", text });
}

// Implements feature 007, FR-502 (AC-7.1.2): only the selected instrument's tunings,
// plus Custom Tuning.
function buildTuningSelect(instrumentId) {
  const select = el("select", { id: "tuning-select", "aria-label": "Tuning" });

  for (const group of groupOrderFor(instrumentId)) {
    const optgroup = el("optgroup", { label: group });
    for (const tuning of theory.tuningsForInstrument(instrumentId).filter((t) => t.group === group)) {
      optgroup.appendChild(el("option", { value: tuning.id, text: tuning.label }));
    }
    select.appendChild(optgroup);
  }

  const customGroup = el("optgroup", { label: "Custom" });
  customGroup.appendChild(el("option", { value: "custom", text: "Custom Tuning" }));
  select.appendChild(customGroup);

  return select;
}

// Implements Story 2, FR-005/FR-006 + UAT round 1 section D1: the previously
// always-visible custom-tuning panel is now a modal, opened by selecting
// "Custom Tuning" or clicking the "Edit" button shown only in custom mode.
// Feature 007, FR-506 (AC-7.3.1): one row per string of the CURRENT instrument, labelled
// from the instrument's own string names.
function buildCustomTuningModal(instrument) {
  const stringLabels = instrument.stringLabels;
  const overlay = el("div", { id: "custom-tuning-modal-overlay", class: "modal-overlay", hidden: "true" });
  const modal = el("div", {
    id: "custom-tuning-modal",
    class: "modal",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "custom-tuning-modal-heading",
  });

  modal.appendChild(el("h2", { id: "custom-tuning-modal-heading", text: "Custom Tuning" }));

  for (let i = 0; i < instrument.stringCount; i++) {
    const row = el("div", { class: "custom-tuning-row" });
    row.appendChild(el("label", { for: `custom-pitch-${i}`, text: stringLabels[i] }));

    const pitchSelect = el("select", { id: `custom-pitch-${i}`, "data-string-index": i });
    for (const pc of CHROMATIC_PITCH_CLASSES) {
      pitchSelect.appendChild(el("option", { value: pc, text: pc }));
    }

    const octaveLabel = el("label", {
      for: `custom-octave-${i}`,
      class: "custom-octave-label",
      text: "Octave",
    });
    const octaveInput = el("input", {
      type: "number",
      id: `custom-octave-${i}`,
      "data-string-index": i,
      min: "0",
      max: "8",
      value: "3",
      "aria-label": `${stringLabels[i]} octave`,
    });

    row.appendChild(pitchSelect);
    row.appendChild(octaveLabel);
    row.appendChild(octaveInput);
    modal.appendChild(row);
  }

  const closeButton = el("button", { type: "button", id: "custom-tuning-modal-close", text: "Close" });
  modal.appendChild(closeButton);
  overlay.appendChild(modal);

  return { overlay, closeButton };
}

function readCustomTuningFromInputs() {
  const pitchClasses = [];
  const octaves = [];
  for (let i = 0; i < currentInstrument().stringCount; i++) {
    pitchClasses.push(document.getElementById(`custom-pitch-${i}`).value);
    octaves.push(Number(document.getElementById(`custom-octave-${i}`).value));
  }
  return { pitchClasses, octaves };
}

function applyStateToCustomInputs() {
  const tuning = state.getActiveTuning();
  if (tuning.presetId !== "custom" || !tuning.customOpenPitchClasses) return;
  for (let i = 0; i < currentInstrument().stringCount; i++) {
    document.getElementById(`custom-pitch-${i}`).value = tuning.customOpenPitchClasses[i];
    document.getElementById(`custom-octave-${i}`).value = tuning.customOpenOctaves[i];
  }
}

// Prepopulate the modal from whatever tuning was active just before switching
// to Custom: existing custom values if there are any, otherwise a copy of
// the previously-selected named preset's own pitches (UAT round 1 section D1).
function resolveInitialCustomTuning() {
  const instrument = currentInstrument();
  const tuning = state.getActiveTuning();
  if (tuning.presetId === "custom" && tuning.customOpenPitchClasses) {
    return { pitchClasses: [...tuning.customOpenPitchClasses], octaves: [...tuning.customOpenOctaves] };
  }
  // Feature 007: seed from this instrument's own tuning, never another instrument's.
  const instrumentTunings = theory.tuningsForInstrument(instrument.id);
  const preset =
    instrumentTunings.find((t) => t.id === tuning.presetId) ||
    instrumentTunings.find((t) => t.id === instrument.defaultTuningId) ||
    instrumentTunings[0];
  return { pitchClasses: [...preset.openPitchClasses], octaves: [...preset.openOctaves] };
}

// Implements feature 007, FR-501 (AC-7.1.1, AC-7.1.3): the Instrument selector. Switching
// changes the string count and the tuning library and nothing else — the root, scale,
// capo, label mode, fret range and chord selection are all left exactly as they were.
export function initInstrumentControls() {
  const container = document.getElementById("instrument-controls");
  container.textContent = "";

  const select = el("select", { id: "instrument-select", "aria-label": "Instrument" });
  for (const instrument of theory.INSTRUMENTS) {
    select.appendChild(el("option", { value: instrument.id, text: instrument.label }));
  }
  select.value = state.getState().instrument;

  select.addEventListener("change", () => {
    state.setInstrument(select.value);
    // The tuning selector and the custom-tuning modal are both instrument-shaped, so
    // they are rebuilt rather than patched.
    initTuningControls();
    syncInstrumentControls();
    rerender();
  });

  container.appendChild(controlLabel("Instrument"));
  container.appendChild(select);
}

// Implements feature 008, FR-602 (AC-8.1.2): the controls only a stringed instrument has
// are hidden on the piano, and the key count only on a stringed instrument. Hidden, not
// removed — their state is kept for when a stringed instrument comes back (AC-8.1.3).
const STRINGED_ONLY_CONTROL_IDS = ["tuning-controls", "capo-controls", "fret-range-controls"];
const KEYBOARD_ONLY_CONTROL_IDS = ["key-count-controls", "key-hue-controls"];

export function syncInstrumentControls() {
  const isKeyboard = currentInstrument().kind === "keyboard";
  for (const id of STRINGED_ONLY_CONTROL_IDS) {
    const container = document.getElementById(id);
    if (container) container.hidden = isKeyboard;
  }
  for (const id of KEYBOARD_ONLY_CONTROL_IDS) {
    const container = document.getElementById(id);
    if (container) container.hidden = !isKeyboard;
  }
}

// Implements feature 008, FR-605 (AC-8.2.2, AC-8.2.3): the piano's key-count selector,
// standard sizes only.
export function initKeyCountControls() {
  const container = document.getElementById("key-count-controls");
  if (!container) return;
  container.textContent = "";

  const select = el("select", { id: "key-count-select", "aria-label": "Number of keys" });
  for (const size of theory.KEYBOARD_SIZES) {
    select.appendChild(el("option", { value: String(size.keyCount), text: `${size.keyCount} keys` }));
  }
  select.value = String(state.getState().keyCount);
  select.addEventListener("change", () => {
    state.setKeyCount(Number(select.value));
    rerender();
  });

  container.appendChild(controlLabel("Keys"));
  container.appendChild(select);
}

// Implements feature 009, FR-703 (AC-9.2.1, AC-9.2.2): the piano's "Key colours" On/Off
// toggle. Its container is keyboard-only, so it is hidden on a stringed instrument.
const KEY_HUE_MODES = [
  { value: true, label: "On" },
  { value: false, label: "Off" },
];

export function initKeyHueControls() {
  const container = document.getElementById("key-hue-controls");
  if (!container) return;
  container.textContent = "";
  container.appendChild(controlLabel("Key colours"));

  const row = el("div", { class: "key-hue-buttons", role: "group", "aria-label": "Key colours" });
  for (const mode of KEY_HUE_MODES) {
    const button = el("button", {
      type: "button",
      "data-key-hue": String(mode.value),
      text: mode.label,
      "aria-pressed": String(state.getState().keyHue === mode.value),
    });
    button.addEventListener("click", () => {
      state.setKeyHue(mode.value);
      syncKeyHueButtons();
      rerender();
    });
    row.appendChild(button);
  }
  container.appendChild(row);
}

function syncKeyHueButtons() {
  const current = String(state.getState().keyHue);
  for (const button of document.querySelectorAll(".key-hue-buttons button")) {
    button.setAttribute("aria-pressed", String(button.dataset.keyHue === current));
  }
}

// Implements Story 2, FR-005/FR-006: tuning selector + custom-tuning modal
export function initTuningControls() {
  const container = document.getElementById("tuning-controls");
  container.textContent = "";
  const modalRoot = document.getElementById("custom-tuning-modal-root");
  modalRoot.textContent = "";

  // Feature 008 (FR-602): the piano has no tuning; this is rebuilt when a stringed
  // instrument is selected again.
  const instrument = currentInstrument();
  if (instrument.kind !== "stringed") return;

  const select = buildTuningSelect(instrument.id);
  const editButton = el("button", { type: "button", id: "custom-tuning-edit", text: "Edit" });
  container.appendChild(controlLabel("Tuning"));
  container.appendChild(select);
  container.appendChild(editButton);

  const { overlay, closeButton } = buildCustomTuningModal(instrument);
  modalRoot.appendChild(overlay);

  select.value = state.getActiveTuning().presetId;
  editButton.hidden = select.value !== "custom";

  function openModal() {
    applyStateToCustomInputs();
    overlay.hidden = false;
  }
  function closeModal() {
    overlay.hidden = true;
  }

  select.addEventListener("change", () => {
    const presetId = select.value;
    if (presetId === "custom") {
      const { pitchClasses, octaves } = resolveInitialCustomTuning();
      state.setTuning("custom", pitchClasses, octaves);
      editButton.hidden = false;
      rerender();
      openModal();
    } else {
      state.setTuning(presetId);
      editButton.hidden = true;
      rerender();
    }
  });

  editButton.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeModal();
  });
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  overlay.addEventListener("change", (event) => {
    if (!event.target.matches("select, input")) return;
    const { pitchClasses, octaves } = readCustomTuningFromInputs();
    state.setTuning("custom", pitchClasses, octaves);
    rerender();
  });
}

// Implements Story 3, FR-008/FR-009 (UAT round 1 section C3): 12-root buttons,
// each with one fixed circle-of-fifths spelling - no sharp/flat toggle.
export function initRootControls() {
  const container = document.getElementById("root-controls");
  container.textContent = "";
  // Feature 003 (AC-3.4.1): "Scale Root", to distinguish it from the chord
  // picker's "Chord Root".
  container.appendChild(controlLabel("Scale Root"));

  const buttonRow = el("div", { class: "root-buttons", role: "group", "aria-label": "Root note" });
  for (const root of theory.ROOTS) {
    const button = el("button", {
      type: "button",
      "data-root": root.label,
      text: root.label,
      "aria-pressed": String(state.getState().root === root.label),
    });
    button.addEventListener("click", () => {
      state.setRoot(root.label);
      syncRootButtons();
      rerender();
    });
    buttonRow.appendChild(button);
  }
  container.appendChild(buttonRow);
}

function syncRootButtons() {
  const current = state.getState().root;
  for (const button of document.querySelectorAll(".root-buttons button")) {
    button.setAttribute("aria-pressed", String(button.dataset.root === current));
  }
}

const SCALE_CATEGORY_ORDER = ["Church Modes", "Pentatonic", "Blues", "Other", "Symmetric", "Bebop"];

// Implements Story 4, FR-010: scale/mode selector grouped by category
export function initScaleControls() {
  const container = document.getElementById("scale-controls");
  container.textContent = "";
  container.appendChild(controlLabel("Scale / Mode"));

  const select = el("select", { id: "scale-select", "aria-label": "Scale or mode" });
  select.appendChild(el("option", { value: "", text: "(No scale)" }));
  for (const category of SCALE_CATEGORY_ORDER) {
    const optgroup = el("optgroup", { label: category });
    for (const scale of theory.SCALES.filter((s) => s.category === category)) {
      optgroup.appendChild(el("option", { value: scale.id, text: scale.label }));
    }
    select.appendChild(optgroup);
  }
  select.value = state.getState().scaleId || "";

  select.addEventListener("change", () => {
    state.setScaleId(select.value || null);
    rerender();
  });

  container.appendChild(select);
}

const LABEL_MODES = [
  { value: "notes", label: "Notes" },
  { value: "degrees", label: "Degrees" },
  { value: "intervals", label: "Intervals" },
];

// Implements Story 6, FR-023: Notes/Degrees/Intervals label-mode buttons
export function initLabelModeControls() {
  const container = document.getElementById("label-mode-controls");
  container.textContent = "";
  container.appendChild(controlLabel("Label Mode"));

  const row = el("div", { class: "label-mode-buttons", role: "group", "aria-label": "Label mode" });
  for (const mode of LABEL_MODES) {
    const button = el("button", {
      type: "button",
      "data-mode": mode.value,
      text: mode.label,
      "aria-pressed": String(state.getState().labelMode === mode.value),
    });
    button.addEventListener("click", () => {
      state.setLabelMode(mode.value);
      syncLabelModeButtons();
      rerender();
    });
    row.appendChild(button);
  }
  container.appendChild(row);
}

function syncLabelModeButtons() {
  const current = state.getState().labelMode;
  for (const button of document.querySelectorAll(".label-mode-buttons button")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === current));
  }
}

function clampFret(v) {
  return Math.max(0, Math.min(24, Math.round(v)));
}

// Implements Story 7/9, FR-025/FR-035/FR-036: slider DOM sync incl. capo lock/release
// Keeps the single dual-handle slider's DOM in sync with state on every
// render, including renders triggered by the capo control's lock/release
// rather than by the slider itself.
export function syncFretRangeControls() {
  const leftHandle = document.getElementById("fret-range-left");
  if (!leftHandle) return; // not built yet
  const rightHandle = document.getElementById("fret-range-right");
  const fill = document.getElementById("fret-range-fill");

  const appState = state.getState();
  const { lowerBound, upperBound } = appState.fretRange;
  const capoLocked = appState.capoFret > 0;

  const leftPct = (lowerBound / 24) * 100;
  const rightPct = (upperBound / 24) * 100;
  const leftText = capoLocked ? "Capo" : lowerBound === 0 ? "N" : String(lowerBound);
  const rightText = String(upperBound);

  leftHandle.style.left = `${leftPct}%`;
  rightHandle.style.left = `${rightPct}%`;
  fill.style.left = `${leftPct}%`;
  fill.style.width = `${Math.max(0, rightPct - leftPct)}%`;

  leftHandle.textContent = leftText;
  rightHandle.textContent = rightText;

  leftHandle.setAttribute("aria-valuemin", capoLocked ? String(appState.capoFret) : "0");
  leftHandle.setAttribute("aria-valuemax", String(upperBound));
  leftHandle.setAttribute("aria-valuenow", String(lowerBound));
  leftHandle.setAttribute("aria-valuetext", leftText);
  leftHandle.setAttribute("aria-disabled", String(capoLocked));
  leftHandle.tabIndex = capoLocked ? -1 : 0;
  leftHandle.classList.toggle("is-locked", capoLocked);

  rightHandle.setAttribute("aria-valuemin", String(lowerBound));
  rightHandle.setAttribute("aria-valuemax", "24");
  rightHandle.setAttribute("aria-valuenow", String(upperBound));
  rightHandle.setAttribute("aria-valuetext", rightText);
}

// Implements Story 7, FR-025/FR-026/FR-027: single dual-handle fret-range slider + reset
// Consolidates what was previously two independent <input type="range">
// controls (UAT round 1 section B1) into one slider with two draggable
// handles, each large enough to display its fret number directly inside it.
export function initFretRangeControls() {
  const container = document.getElementById("fret-range-controls");
  container.textContent = "";
  container.appendChild(controlLabel("Visible Frets"));

  const fill = el("div", { class: "fret-range-fill", id: "fret-range-fill" });
  const leftHandle = el("div", {
    id: "fret-range-left",
    class: "fret-range-thumb",
    role: "slider",
    tabindex: "0",
    "aria-label": "Lower visible fret bound",
    "aria-valuemin": "0",
    "aria-valuemax": "24",
  });
  const rightHandle = el("div", {
    id: "fret-range-right",
    class: "fret-range-thumb",
    role: "slider",
    tabindex: "0",
    "aria-label": "Upper visible fret bound",
    "aria-valuemin": "0",
    "aria-valuemax": "24",
  });

  const track = el("div", { class: "fret-range-track" }, [fill, leftHandle, rightHandle]);
  const slider = el("div", { class: "fret-range-slider" }, [track]);
  const resetButton = el("button", { type: "button", id: "fret-range-reset", text: "Reset range" });

  function applyBounds(lower, upper) {
    state.setFretRange(lower, upper);
    rerender();
  }

  function fractionToFret(clientX) {
    const rect = track.getBoundingClientRect();
    const width = rect.width || 1;
    return clampFret(((clientX - rect.left) / width) * 24);
  }

  // Move one handle to an absolute fret, honouring the capo lock (FR-035) and
  // the no-inversion constraint (FR-026).
  function moveHandleTo(which, value) {
    const { lowerBound, upperBound } = state.getState().fretRange;
    if (which === "left") {
      if (state.getState().capoFret > 0) return; // locked to capo (FR-035)
      applyBounds(Math.min(value, upperBound), upperBound);
    } else {
      applyBounds(lowerBound, Math.max(value, lowerBound));
    }
  }

  // `animateFirstJump` keeps the tap animation (AC-6.4.3) on for the initial
  // leap to the tapped fret; from the first pointermove onwards the handle
  // must track the pointer exactly, so the transition is suppressed.
  function beginDrag(which, animateFirstJump = false) {
    if (!animateFirstJump) slider.classList.add("is-dragging");
    const onMove = (event) => {
      slider.classList.add("is-dragging");
      moveHandleTo(which, fractionToFret(event.clientX));
    };
    const onUp = () => {
      slider.classList.remove("is-dragging");
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
  }

  leftHandle.addEventListener("pointerdown", (event) => {
    event.stopPropagation(); // the handle's own drag, not a track tap
    beginDrag("left");
  });
  rightHandle.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    beginDrag("right");
  });

  // Implements feature 006, FR-404 (AC-6.4.1, AC-6.4.2): tapping anywhere on
  // the slider moves the nearer handle there and then keeps following the
  // pointer, so the range is reachable by a single tap on a TV remote or
  // touchscreen where a precise drag from a 2.2rem thumb is not. The whole
  // padded slider box is the target, not just the 4px track.
  slider.addEventListener("pointerdown", (event) => {
    const appState = state.getState();
    const { lowerBound, upperBound } = appState.fretRange;
    const value = fractionToFret(event.clientX);
    // With the left handle capo-locked it cannot be the nearer one (FR-035).
    const which =
      appState.capoFret > 0
        ? "right"
        : Math.abs(value - lowerBound) <= Math.abs(value - upperBound)
        ? "left"
        : "right";
    moveHandleTo(which, value);
    beginDrag(which, true);
  });

  function handleKey(which, event) {
    const appState = state.getState();
    if (which === "left" && appState.capoFret > 0) return; // locked to capo (FR-035)
    const { lowerBound, upperBound } = appState.fretRange;
    const step =
      event.key === "ArrowRight" || event.key === "ArrowUp"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowDown"
        ? -1
        : event.key === "PageUp"
        ? 5
        : event.key === "PageDown"
        ? -5
        : null;

    if (which === "left") {
      let next;
      if (step !== null) next = lowerBound + step;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = upperBound;
      else return;
      event.preventDefault();
      applyBounds(clampFret(Math.min(next, upperBound)), upperBound);
    } else {
      let next;
      if (step !== null) next = upperBound + step;
      else if (event.key === "Home") next = lowerBound;
      else if (event.key === "End") next = 24;
      else return;
      event.preventDefault();
      applyBounds(lowerBound, clampFret(Math.max(next, lowerBound)));
    }
  }

  leftHandle.addEventListener("keydown", (event) => handleKey("left", event));
  rightHandle.addEventListener("keydown", (event) => handleKey("right", event));

  resetButton.addEventListener("click", () => {
    state.setFretRange(0, 24);
    rerender();
  });

  container.appendChild(slider);
  container.appendChild(resetButton);

  syncFretRangeControls();
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

// Implements feature 003, FR-101/FR-102/FR-104 (AC-3.1.1, AC-3.1.2,
// AC-3.2.1, AC-3.2.9, AC-3.3.x): chord picker (root-as-degree + quality),
// Scale/Chord view toggle, and the chord summary that replaces the removed
// "Bright notes" text. Rebuilt after every render, like the toggle row it
// replaces.
export function updateChordInfo() {
  const container = document.getElementById("chord-info");
  container.textContent = "";

  const appState = state.getState();
  const trueRootSemitone = fretboard.getEffectiveRootSemitone(appState);
  if (trueRootSemitone === null) return;

  const keyContext = {
    root: appState.root,
    accidentalPreference: appState.accidentalPreference,
    scaleId: appState.scaleId,
  };

  // Chord root dropdown: 12 chromatic roots as degrees of the current scale
  // (AC-3.1.1), non-diatonic ones marked and annotated with their borrowed
  // source (AC-3.3.2) or "(in scale)" flags for non-heptatonic scales
  // (AC-3.3.3). Degree analysis is theory.js's, never re-derived here.
  const rootGroup = el("div", { class: "chord-subcontrol" });
  rootGroup.appendChild(controlLabel("Chord Root"));
  const rootSelect = el("select", { id: "chord-root-select", "aria-label": "Chord root" });
  const scale = appState.scaleId ? theory.SCALES.find((s) => s.id === appState.scaleId) : null;
  const isHeptatonic = scale !== null && scale !== undefined && scale.semitoneOffsets.length === 7;
  for (const option of theory.getChordRootOptions(keyContext)) {
    let text;
    if (option.degreeLabel === null) {
      text = option.noteName;
    } else if (isHeptatonic) {
      text = `${option.degreeLabel} — ${option.noteName}`;
      if (!option.inScale) {
        text += option.borrowedFrom ? ` (borrowed: ${option.borrowedFrom.join(" / ")})` : " (chromatic)";
      }
    } else {
      text = `${option.degreeLabel} — ${option.noteName}${option.inScale ? " (in scale)" : ""}`;
    }
    const optionEl = el("option", { value: String(option.offset), text });
    if (option.degreeLabel !== null && !option.inScale) optionEl.classList.add("non-diatonic");
    rootSelect.appendChild(optionEl);
  }
  rootSelect.value = String(appState.chordRootOffset);
  rootSelect.addEventListener("change", () => {
    state.setChordRootOffset(Number(rootSelect.value));
    rerender();
  });
  rootGroup.appendChild(rootSelect);
  container.appendChild(rootGroup);

  // Chord quality dropdown: the full 20-quality vocabulary (AC-3.1.2), each
  // entry marked diatonic or not for the CURRENT chord root (AC-6.2.1) —
  // Fmaj7 belongs to C major, F7 does not. The verdict is theory.js's, and
  // scales it cannot analyse leave every entry unmarked (AC-6.2.2).
  const qualityGroup = el("div", { class: "chord-subcontrol" });
  qualityGroup.appendChild(controlLabel("Chord Quality"));
  const qualitySelect = el("select", { id: "chord-quality-select", "aria-label": "Chord quality" });
  for (const quality of theory.getChordQualityOptions(appState.chordRootOffset, keyContext)) {
    const optionEl = el("option", { value: quality.id, text: quality.label });
    if (quality.analyzed) {
      optionEl.classList.add(quality.inScale ? "diatonic" : "non-diatonic");
      optionEl.title = quality.inScale ? "Diatonic to the key" : "Outside the key";
    }
    qualitySelect.appendChild(optionEl);
  }
  qualitySelect.value = appState.chordQualityId;
  qualitySelect.addEventListener("change", () => {
    state.setChordQualityId(qualitySelect.value);
    rerender();
  });
  qualityGroup.appendChild(qualitySelect);
  container.appendChild(qualityGroup);

  // Scale/Chord view toggle (AC-3.2.1).
  const viewGroup = el("div", { class: "chord-subcontrol" });
  viewGroup.appendChild(controlLabel("View"));
  const viewRow = el("div", { class: "view-mode-buttons", role: "group", "aria-label": "Fretboard view" });
  for (const mode of [
    { value: "scale", label: "Scale" },
    { value: "chord", label: "Chord" },
  ]) {
    const button = el("button", {
      type: "button",
      "data-view": mode.value,
      text: mode.label,
      "aria-pressed": String(appState.viewMode === mode.value),
    });
    button.addEventListener("click", () => {
      state.setViewMode(mode.value);
      rerender();
    });
    viewRow.appendChild(button);
  }
  viewGroup.appendChild(viewRow);
  container.appendChild(viewGroup);

  // Feature 010 (FR-805, AC-10.2.1, AC-10.2.2): Show extensions On/Off. It only
  // changes Chord view, so it is only offered there.
  if (appState.viewMode === "chord") {
    const extensionsGroup = el("div", { class: "chord-subcontrol", id: "show-extensions-controls" });
    extensionsGroup.appendChild(controlLabel("Show extensions"));
    const extensionsRow = el("div", { class: "show-extensions-buttons", role: "group", "aria-label": "Show extensions" });
    for (const mode of [
      { value: true, label: "On" },
      { value: false, label: "Off" },
    ]) {
      const button = el("button", {
        type: "button",
        "data-show-extensions": String(mode.value),
        text: mode.label,
        "aria-pressed": String(appState.showExtensions === mode.value),
      });
      button.addEventListener("click", () => {
        state.setShowExtensions(mode.value);
        rerender();
      });
      extensionsRow.appendChild(button);
    }
    extensionsGroup.appendChild(extensionsRow);
    container.appendChild(extensionsGroup);
  }

  // Chord summary (AC-3.2.9): name + spelled tones, ALWAYS anchored to the
  // TRUE root (FR-108) - it can legitimately diverge from the fretboard's
  // capo+Relative-shifted highlighting, matching the FR-047/FR-048 split.
  const chordRootSemitone = mod12(trueRootSemitone + appState.chordRootOffset);
  const chordName = theory.getChordName(chordRootSemitone, appState.chordQualityId, keyContext);
  // spellPitchClass needs a concrete scale for letter-walking; with "(No
  // scale)" selected fall back to ionian, mirroring fretboard.js's
  // effectiveKeyContext convention.
  const spellContext = appState.scaleId ? keyContext : { ...keyContext, scaleId: "ionian" };
  const toneNames = theory
    .computeChordTones(chordRootSemitone, appState.chordQualityId)
    .map((semitone) => theory.spellPitchClass(semitone, spellContext));
  const summaryGroup = el("div", { class: "chord-subcontrol" });
  const summary = el("p", { class: "chord-summary" });
  summary.textContent = `${chordName}: ${toneNames.join(", ")}`;
  summaryGroup.appendChild(summary);

  // Modal-mixture readout (AC-6.3.1/6.3.2/6.3.3): where the WHOLE chord sits
  // relative to the key, quality included — the root dropdown only ever spoke
  // for the root. Analysis is theory.js's; this only renders the verdict.
  const mixture = theory.analyzeChordMixture(appState.chordRootOffset, appState.chordQualityId, keyContext);
  if (mixture.analyzed) {
    const scaleLabel = theory.SCALES.find((s) => s.id === appState.scaleId).label;
    const line = el("p", { class: "chord-mixture", id: "chord-mixture" });
    if (mixture.inScale) {
      line.classList.add("is-diatonic");
      line.textContent = `Diatonic to ${appState.root} ${scaleLabel}`;
    } else if (mixture.sources) {
      line.classList.add("is-borrowed");
      line.textContent = `Modal mixture — borrowed from ${appState.root} ${mixture.sources.join(", ")}`;
    } else {
      line.classList.add("is-chromatic");
      line.textContent = "Chromatic — no parallel church mode contains every tone";
    }
    summaryGroup.appendChild(line);
  }

  // Feature 004 (FR-201/FR-204, AC-4.1.x): strum the selected chord. Voicing
  // is computed from the TRUE root (like the summary above, never the
  // capo-shifted highlight root) and only inside this gesture handler.
  // Feature 008 (AC-8.4.3, AC-8.4.4): the instrument decides how it sounds — strummed
  // through the guitar sample on strings, struck at once through the piano voice on the piano.
  const playButton = el("button", {
    type: "button",
    id: "play-chord-button",
    text: "▶ Play chord",
    "aria-label": `Play ${chordName} chord`,
  });
  playButton.addEventListener("click", () => {
    const instrument = currentInstrument();
    audio.playChord(
      theory.computeChordVoicing(chordRootSemitone, appState.chordQualityId),
      instrument.chordStrumSeconds,
      instrument.voice
    );
  });
  summaryGroup.appendChild(playButton);
  container.appendChild(summaryGroup);
}

// Implements Story 9, FR-033/FR-037: capo fret selector + Absolute/Relative toggle
export function initCapoControls() {
  const container = document.getElementById("capo-controls");
  container.textContent = "";
  container.appendChild(controlLabel("Capo"));

  const select = el("select", { id: "capo-select", "aria-label": "Capo fret" });
  select.appendChild(el("option", { value: "0", text: "No capo" }));
  for (let fret = 1; fret <= 12; fret++) {
    select.appendChild(el("option", { value: String(fret), text: `Fret ${fret}` }));
  }
  select.value = String(state.getState().capoFret);
  select.addEventListener("change", () => {
    state.setCapoFret(Number(select.value));
    rerender();
  });
  container.appendChild(select);

  container.appendChild(controlLabel("Fret Reference"));
  const modeRow = el("div", {
    class: "capo-label-mode-buttons",
    role: "group",
    "aria-label": "Absolute or Relative labeling",
  });
  for (const mode of [
    { value: "absolute", label: "Absolute" },
    { value: "relative", label: "Relative" },
  ]) {
    const button = el("button", {
      type: "button",
      "data-capo-mode": mode.value,
      text: mode.label,
      "aria-pressed": String(state.getState().capoLabelMode === mode.value),
    });
    button.addEventListener("click", () => {
      state.setCapoLabelMode(mode.value);
      syncCapoModeButtons();
      rerender();
    });
    modeRow.appendChild(button);
  }
  container.appendChild(modeRow);
}

function syncCapoModeButtons() {
  const current = state.getState().capoLabelMode;
  for (const button of document.querySelectorAll(".capo-label-mode-buttons button")) {
    button.setAttribute("aria-pressed", String(button.dataset.capoMode === current));
  }
}

// Implements Story 1-9 wiring: bootstraps every control and its render hooks
export function initControls() {
  initInstrumentControls();
  initTuningControls();
  initRootControls();
  initScaleControls();
  initLabelModeControls();
  initFretRangeControls();
  initCapoControls();
  initKeyCountControls();
  initKeyHueControls();
  syncInstrumentControls();
  fretboard.onAfterRender(updateChordInfo);
  fretboard.onAfterRender(syncFretRangeControls);
  updateChordInfo();
}
