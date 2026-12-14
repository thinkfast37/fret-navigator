// jsdom-based tests for js/state.js per constitution Principle IV.
import { test, describe, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;

const state = await import("../src/js/state.js");

beforeEach(() => {
  localStorage.clear();
  state.load();
});

describe("getState", () => {
  test("returns the current in-memory state tuple with documented defaults", () => {
    const s = state.getState();
    assert.equal(state.getActiveTuning().presetId, "standard");
    assert.equal(s.instrument, "guitar");
    // Feature 002-default-root-scale: first load defaults to C Ionian so the
    // fretboard is highlighted immediately instead of starting blank.
    assert.equal(s.root, "C");
    assert.equal(s.scaleId, "ionian");
    assert.equal(s.labelMode, "notes");
    assert.equal(s.capoFret, 0);
    assert.equal(s.capoLabelMode, "absolute");
    assert.deepEqual(s.fretRange, { lowerBound: 0, upperBound: 24 });
  });
});

describe("setTuning", () => {
  test("US2 Scenario 1: selecting a named tuning updates the active instrument's tuning", () => {
    state.setTuning("drop-d");
    assert.deepEqual(state.getActiveTuning(), {
      presetId: "drop-d",
      customOpenPitchClasses: null,
      customOpenOctaves: null,
    });
  });

  test("US2 Scenario 5: custom tuning stores independent per-string pitches", () => {
    const pcs = ["E", "B", "G", "D", "A", "D"];
    const octs = [4, 3, 3, 3, 2, 1];
    state.setTuning("custom", pcs, octs);
    const t = state.getActiveTuning();
    assert.equal(t.presetId, "custom");
    assert.deepEqual(t.customOpenPitchClasses, pcs);
    assert.deepEqual(t.customOpenOctaves, octs);
  });
});

describe("setRoot", () => {
  test("US3 Scenario 1: sets the selected root note (all 12 canonical roots, UAT round 1 section C3)", () => {
    for (const root of ["A", "Ab", "B", "Bb", "C", "D", "Db", "E", "Eb", "F", "F#", "G"]) {
      state.setRoot(root);
      assert.equal(state.getState().root, root);
    }
  });

  // (The focal-point/override reset test that stood here was removed 2026-09-07:
  // the focal-point criteria were superseded by feature 003 — the chord-selection reset is covered by
  // the AC-3.1.4 tests below.)

  test("US3 Scenario 2 (UAT round 1 section C3): accidentalPreference is derived automatically from the root's circle-of-fifths side, not user-toggled", () => {
    for (const root of ["C", "G", "D", "A", "E", "B", "F#"]) {
      state.setRoot(root);
      assert.equal(state.getState().accidentalPreference, "sharp", `${root} should be sharp-side`);
    }
    for (const root of ["Db", "Ab", "Eb", "Bb", "F"]) {
      state.setRoot(root);
      assert.equal(state.getState().accidentalPreference, "flat", `${root} should be flat-side`);
    }
  });
});

describe("setScaleId", () => {
  test("US4 Scenario 2: switching scale updates scaleId", () => {
    state.setRoot("C");
    state.setScaleId("ionian");
    state.setScaleId("dorian");
    assert.equal(state.getState().scaleId, "dorian");
  });
});

// (setFocalDegreeSemitone/setChordToneOverride describes removed 2026-09-07:
// the focal-point/toggle criteria were superseded by feature 003's chord selection, below.)

describe("chord selection (feature 003)", () => {
  test("AC-3.1.4 — Chord selection defaults to the scale root with a diatonic quality", () => {
    const s = state.getState(); // fresh C Ionian defaults
    assert.equal(s.chordRootOffset, 0);
    assert.equal(s.chordQualityId, "major");
    assert.equal(s.viewMode, "scale");
  });

  test("AC-3.1.4 — Chord selection defaults to the scale root with a diatonic quality: reset on root change", () => {
    state.setChordRootOffset(7);
    state.setChordQualityId("dom7");
    state.setRoot("D");
    assert.equal(state.getState().chordRootOffset, 0);
    assert.equal(state.getState().chordQualityId, "major");
  });

  test("AC-3.1.4 — Chord selection defaults to the scale root with a diatonic quality: reset on scale change picks that scale's tonic quality", () => {
    state.setChordRootOffset(7);
    state.setChordQualityId("maj9");
    state.setScaleId("aeolian");
    assert.equal(state.getState().chordRootOffset, 0);
    assert.equal(state.getState().chordQualityId, "minor");
    state.setScaleId("locrian");
    assert.equal(state.getState().chordQualityId, "dim");
  });

  test("setters store chord root offset, quality, and view mode", () => {
    state.setChordRootOffset(10);
    state.setChordQualityId("m7b5");
    state.setViewMode("chord");
    const s = state.getState();
    assert.equal(s.chordRootOffset, 10);
    assert.equal(s.chordQualityId, "m7b5");
    assert.equal(s.viewMode, "chord");
  });

  test("view mode survives a root/scale change (only the chord resets)", () => {
    state.setViewMode("chord");
    state.setRoot("E");
    assert.equal(state.getState().viewMode, "chord");
  });
});

describe("setLabelMode", () => {
  test("US6 Scenarios 2-4: switches between notes/degrees/intervals", () => {
    for (const mode of ["degrees", "intervals", "notes"]) {
      state.setLabelMode(mode);
      assert.equal(state.getState().labelMode, mode);
    }
  });
});

describe("setCapoFret", () => {
  test("US9 Scenario 1: placing a capo locks the fret-range lower bound to the capo fret", () => {
    state.setCapoFret(3);
    assert.equal(state.getState().capoFret, 3);
    assert.equal(state.getState().fretRange.lowerBound, 3);
  });

  test("FR-044 (UAT round 1 section C2): right handle shifts by the same delta as the left handle's snap, preserving the previously-visible width", () => {
    state.setFretRange(0, 2); // width 2
    state.setCapoFret(5); // left snaps 0 -> 5 (delta +5); right shifts 2 -> 7
    assert.equal(state.getState().fretRange.lowerBound, 5);
    assert.equal(state.getState().fretRange.upperBound, 7);
  });

  test("FR-044: the shifted right handle is clamped to a maximum of 24 regardless of the computed delta", () => {
    state.setFretRange(10, 24); // width 14
    state.setCapoFret(12); // delta +2 -> 24+2=26, clamped to 24
    assert.equal(state.getState().fretRange.lowerBound, 12);
    assert.equal(state.getState().fretRange.upperBound, 24);
  });

  test("US9 Scenario 6: releasing capo to 0 restores the lower bound to the nut", () => {
    state.setCapoFret(4);
    state.setCapoFret(0);
    assert.equal(state.getState().fretRange.lowerBound, 0);
  });
});

describe("setCapoLabelMode", () => {
  test("US9 Scenario 3: switches between absolute and relative labeling", () => {
    state.setCapoLabelMode("relative");
    assert.equal(state.getState().capoLabelMode, "relative");
    state.setCapoLabelMode("absolute");
    assert.equal(state.getState().capoLabelMode, "absolute");
  });
});

describe("setFretRange", () => {
  test("US7 Scenario 2: dragging left handle updates the lower bound", () => {
    state.setFretRange(5, 24);
    assert.deepEqual(state.getState().fretRange, { lowerBound: 5, upperBound: 24 });
  });

  test("US7 Scenario 3: dragging right handle updates the upper bound", () => {
    state.setFretRange(0, 12);
    assert.deepEqual(state.getState().fretRange, { lowerBound: 0, upperBound: 12 });
  });

  test("US7 Scenario 4: both handles combined", () => {
    state.setFretRange(3, 15);
    assert.deepEqual(state.getState().fretRange, { lowerBound: 3, upperBound: 15 });
  });

  test("US7 Scenario 5: inverted input is swapped rather than allowed to collapse/invert", () => {
    state.setFretRange(20, 10);
    assert.deepEqual(state.getState().fretRange, { lowerBound: 10, upperBound: 20 });
  });

  test("clamps out-of-bounds values to 0-24", () => {
    state.setFretRange(-5, 30);
    assert.deepEqual(state.getState().fretRange, { lowerBound: 0, upperBound: 24 });
  });

  test("while a capo is active, the lower bound stays pinned to the capo fret", () => {
    state.setCapoFret(4);
    state.setFretRange(0, 24);
    assert.equal(state.getState().fretRange.lowerBound, 4);
  });
});

describe("save/load persistence", () => {
  test("FR-039/FR-040: save() writes a schemaVersion'd payload that load() restores", () => {
    state.setRoot("A");
    state.setScaleId("mixolydian");
    state.setCapoFret(2);

    const raw = localStorage.getItem("fret-navigator-settings");
    const parsed = JSON.parse(raw);
    assert.equal(parsed.schemaVersion, 6);
    assert.equal(parsed.root, "A");

    const restored = state.load();
    assert.equal(restored.root, "A");
    assert.equal(restored.scaleId, "mixolydian");
    assert.equal(restored.capoFret, 2);
  });

  test("load() falls back to C Ionian defaults when localStorage is empty (feature 002, FR-001)", () => {
    localStorage.clear();
    const restored = state.load();
    assert.equal(restored.root, "C");
    assert.equal(restored.scaleId, "ionian");
    assert.equal(restored.capoFret, 0);
  });

  test("load() falls back to C Ionian defaults on corrupt JSON (feature 002, FR-001)", () => {
    localStorage.setItem("fret-navigator-settings", "{not valid json");
    const restored = state.load();
    assert.equal(restored.root, "C");
    assert.equal(restored.scaleId, "ionian");
  });

  test("load() falls back to C Ionian defaults when stored data fails validation (feature 002, FR-001)", () => {
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({ schemaVersion: 1, root: "not-a-root", tuning: { presetId: "standard" } })
    );
    const restored = state.load();
    assert.equal(restored.root, "C");
    assert.equal(restored.scaleId, "ionian");
    assert.equal(restored.tunings.guitar.presetId, "standard");
  });

  test("feature 002, FR-005: a previously persisted null root/scaleId is honored, not overridden to the new C Ionian default", () => {
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        schemaVersion: 1,
        tuning: { presetId: "standard", customOpenPitchClasses: null, customOpenOctaves: null },
        root: null,
        accidentalPreference: "sharp",
        scaleId: null,
        focalDegreeSemitone: 0,
        chordToneOverrides: [],
        labelMode: "notes",
        capoFret: 0,
        capoLabelMode: "absolute",
        fretRange: { lowerBound: 0, upperBound: 24 },
      })
    );
    const restored = state.load();
    assert.equal(restored.root, null);
    assert.equal(restored.scaleId, null);
  });

  test("AC-3.1.5 — Chord selection persists across reloads", () => {
    state.setChordRootOffset(4);
    state.setChordQualityId("dom7");
    state.setViewMode("chord");
    const restored = state.load();
    assert.equal(restored.chordRootOffset, 4);
    assert.equal(restored.chordQualityId, "dom7");
    assert.equal(restored.viewMode, "chord");
  });

  test("AC-3.1.6 — Saved settings from the previous focal-point system load cleanly", () => {
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        schemaVersion: 1,
        tuning: { presetId: "drop-d", customOpenPitchClasses: null, customOpenOctaves: null },
        root: "A",
        accidentalPreference: "sharp",
        scaleId: "aeolian",
        focalDegreeSemitone: 7,
        chordToneOverrides: [{ semitone: 2, on: true }],
        labelMode: "degrees",
        capoFret: 3,
        capoLabelMode: "relative",
        fretRange: { lowerBound: 3, upperBound: 15 },
      })
    );
    const restored = state.load();
    // Surviving v1 fields preserved
    assert.equal(restored.tunings.guitar.presetId, "drop-d");
    assert.equal(restored.root, "A");
    assert.equal(restored.scaleId, "aeolian");
    assert.equal(restored.labelMode, "degrees");
    assert.equal(restored.capoFret, 3);
    assert.equal(restored.capoLabelMode, "relative");
    assert.deepEqual(restored.fretRange, { lowerBound: 3, upperBound: 15 });
    // Removed fields dropped; new fields at their defaults for the stored scale
    assert.equal("focalDegreeSemitone" in restored, false);
    assert.equal("chordToneOverrides" in restored, false);
    assert.equal(restored.chordRootOffset, 0);
    assert.equal(restored.chordQualityId, "minor"); // aeolian tonic triad
    assert.equal(restored.viewMode, "scale");
    // Re-saved payload is the current schemaVersion (6 since feature 010)
    state.save();
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).schemaVersion, 6);
  });

  test("AC-3.1.6 — Saved settings from the previous focal-point system load cleanly: v2 validation rejects junk chord fields", () => {
    state.setRoot("A");
    const raw = JSON.parse(localStorage.getItem("fret-navigator-settings"));
    raw.chordQualityId = "power5";
    localStorage.setItem("fret-navigator-settings", JSON.stringify(raw));
    const restored = state.load();
    assert.equal(restored.root, "C"); // fell back to defaults
    assert.equal(restored.chordQualityId, "major");
  });

  test("feature 002, FR-005: a previously persisted non-default root/scaleId is honored, not overridden to C Ionian", () => {
    state.setRoot("A");
    state.setScaleId("mixolydian");
    const restored = state.load();
    assert.equal(restored.root, "A");
    assert.equal(restored.scaleId, "mixolydian");
  });

  // (The chord-tone-override pruning test that stood here was removed 2026-09-07:
  // overrides no longer exist; their criteria were superseded by feature 003.)
});

// ---- Feature 006: key-aware chord quality (T602) ----

describe("chord quality lifecycle (feature 006)", () => {
  test("AC-6.1.3 — An explicitly chosen quality survives until the root or key changes", () => {
    state.setRoot("C");
    state.setScaleId("ionian");

    // An explicit override sticks, and survives a reload.
    state.setChordRootOffset(2); // degree ii -> snaps to minor (AC-6.1.1)
    assert.equal(state.getState().chordQualityId, "minor");
    state.setChordQualityId("min9");
    assert.equal(state.getState().chordQualityId, "min9");
    assert.equal(state.load().chordQualityId, "min9", "the override must persist across a reload");

    // Nothing but a root, scale-root or scale change replaces it.
    state.setLabelMode("degrees");
    state.setCapoFret(3);
    state.setViewMode("chord");
    assert.equal(state.getState().chordQualityId, "min9");

    // The next chord-root change replaces it with that root's key default.
    state.setChordRootOffset(7); // degree V in C Ionian
    assert.equal(state.getState().chordQualityId, "major");

    // So does a scale change...
    state.setChordQualityId("maj9");
    state.setScaleId("aeolian");
    assert.equal(state.getState().chordQualityId, "minor");

    // ...and a scale-root change.
    state.setChordQualityId("maj9");
    state.setRoot("G");
    assert.equal(state.getState().chordQualityId, "minor");
  });

  test("AC-6.1.1 — A diatonic chord root defaults to the scale's own triad on that degree: through setChordRootOffset", () => {
    state.setRoot("C");
    state.setScaleId("ionian");
    for (const [offset, expected] of [[2, "minor"], [4, "minor"], [5, "major"], [7, "major"], [11, "dim"]]) {
      state.setChordRootOffset(offset);
      assert.equal(state.getState().chordQualityId, expected, `offset ${offset}`);
    }
  });
});

// ---- Feature 007: per-instrument tuning memory and the v2 -> v3 migration (T705, T706) ----

describe("instrument selection and per-instrument tunings (feature 007)", () => {
  test("AC-7.1.3 — Switching instruments leaves the musical context untouched", () => {
    state.setRoot("A");
    state.setScaleId("aeolian");
    state.setChordQualityId("minor");
    state.setLabelMode("degrees");
    state.setCapoFret(3);
    state.setViewMode("chord");
    const before = { ...state.getState() };

    state.setInstrument("ukulele");
    const after = state.getState();

    assert.equal(after.instrument, "ukulele");
    for (const key of [
      "root",
      "accidentalPreference",
      "scaleId",
      "chordRootOffset",
      "chordQualityId",
      "viewMode",
      "labelMode",
      "capoFret",
      "capoLabelMode",
    ]) {
      assert.deepEqual(after[key], before[key], `${key} should survive an instrument switch`);
    }
    assert.deepEqual(after.fretRange, before.fretRange);
  });

  test("AC-7.4.1 — Each instrument remembers its own last tuning", () => {
    state.setTuning("dadgad");
    state.setInstrument("ukulele");
    assert.equal(state.getActiveTuning().presetId, "uke-standard");

    state.setTuning("uke-canadian-d");
    state.setInstrument("guitar");
    assert.equal(state.getActiveTuning().presetId, "dadgad");

    state.setInstrument("ukulele");
    assert.equal(state.getActiveTuning().presetId, "uke-canadian-d");

    // A custom tuning is remembered the same way, and survives a reload.
    state.setTuning("custom", ["A", "E", "C", "G"], [4, 4, 4, 3]);
    state.setInstrument("guitar");
    const restored = state.load();
    assert.equal(restored.tunings.guitar.presetId, "dadgad");
    assert.equal(restored.tunings.ukulele.presetId, "custom");
    assert.deepEqual(restored.tunings.ukulele.customOpenPitchClasses, ["A", "E", "C", "G"]);
  });

  test("AC-7.4.2 — Settings saved before this feature load as a guitar in their saved tuning", () => {
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        schemaVersion: 2,
        tuning: { presetId: "drop-d", customOpenPitchClasses: null, customOpenOctaves: null },
        root: "A",
        accidentalPreference: "sharp",
        scaleId: "aeolian",
        chordRootOffset: 0,
        chordQualityId: "minor",
        viewMode: "scale",
        labelMode: "degrees",
        capoFret: 3,
        capoLabelMode: "relative",
        fretRange: { lowerBound: 3, upperBound: 15 },
      })
    );
    const restored = state.load();
    assert.equal(restored.instrument, "guitar");
    assert.equal(restored.tunings.guitar.presetId, "drop-d");
    assert.equal(restored.tunings.ukulele.presetId, "uke-standard");
    assert.equal("tuning" in restored, false);
    // Every other saved setting survives.
    assert.equal(restored.root, "A");
    assert.equal(restored.scaleId, "aeolian");
    assert.equal(restored.labelMode, "degrees");
    assert.equal(restored.capoFret, 3);
    assert.equal(restored.capoLabelMode, "relative");
    assert.deepEqual(restored.fretRange, { lowerBound: 3, upperBound: 15 });
  });

  test("AC-7.4.2 — Settings saved before this feature load as a guitar in their saved tuning: a saved custom tuning migrates too", () => {
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        schemaVersion: 2,
        tuning: {
          presetId: "custom",
          customOpenPitchClasses: ["D", "A", "F", "C", "G", "D"],
          customOpenOctaves: [4, 3, 3, 3, 2, 2],
        },
        root: "C",
        accidentalPreference: "sharp",
        scaleId: "ionian",
        chordRootOffset: 0,
        chordQualityId: "major",
        viewMode: "scale",
        labelMode: "notes",
        capoFret: 0,
        capoLabelMode: "absolute",
        fretRange: { lowerBound: 0, upperBound: 24 },
      })
    );
    const restored = state.load();
    assert.equal(restored.instrument, "guitar");
    assert.equal(restored.tunings.guitar.presetId, "custom");
    assert.deepEqual(restored.tunings.guitar.customOpenPitchClasses, ["D", "A", "F", "C", "G", "D"]);
  });

  test("AC-7.4.3 — Saved settings whose string count contradicts their instrument fall back safely", () => {
    const valid = {
      schemaVersion: 3,
      instrument: "guitar",
      tunings: {
        guitar: { presetId: "standard", customOpenPitchClasses: null, customOpenOctaves: null },
        ukulele: { presetId: "uke-standard", customOpenPitchClasses: null, customOpenOctaves: null },
      },
      root: "C",
      accidentalPreference: "sharp",
      scaleId: "ionian",
      chordRootOffset: 0,
      chordQualityId: "major",
      viewMode: "scale",
      labelMode: "notes",
      capoFret: 0,
      capoLabelMode: "absolute",
      fretRange: { lowerBound: 0, upperBound: 24 },
    };

    // An unknown instrument.
    localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...valid, instrument: "banjo" }));
    assert.equal(state.load().instrument, "guitar");

    // A four-entry custom tuning filed under the six-string guitar.
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        ...valid,
        tunings: {
          ...valid.tunings,
          guitar: { presetId: "custom", customOpenPitchClasses: ["A", "E", "C", "G"], customOpenOctaves: [4, 4, 4, 4] },
        },
      })
    );
    let restored = state.load();
    assert.equal(restored.tunings.guitar.presetId, "standard");

    // A six-entry custom tuning filed under the four-string ukulele.
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({
        ...valid,
        tunings: {
          ...valid.tunings,
          ukulele: {
            presetId: "custom",
            customOpenPitchClasses: ["E", "B", "G", "D", "A", "E"],
            customOpenOctaves: [4, 3, 3, 3, 2, 2],
          },
        },
      })
    );
    restored = state.load();
    assert.equal(restored.tunings.ukulele.presetId, "uke-standard");

    // A payload missing the tunings map entirely.
    const { tunings, ...withoutTunings } = valid;
    localStorage.setItem("fret-navigator-settings", JSON.stringify(withoutTunings));
    assert.equal(state.load().tunings.guitar.presetId, "standard");
  });
});

describe("piano mode state (feature 008)", () => {
  const v3 = () => ({
    schemaVersion: 3,
    instrument: "ukulele",
    tunings: {
      guitar: { presetId: "dadgad", customOpenPitchClasses: null, customOpenOctaves: null },
      ukulele: { presetId: "uke-canadian-d", customOpenPitchClasses: null, customOpenOctaves: null },
    },
    root: "A",
    accidentalPreference: "sharp",
    scaleId: "dorian",
    chordRootOffset: 5,
    chordQualityId: "major",
    viewMode: "chord",
    labelMode: "intervals",
    capoFret: 2,
    capoLabelMode: "relative",
    fretRange: { lowerBound: 2, upperBound: 14 },
  });

  test("AC-8.1.3 — Stringed-instrument settings survive a trip to the piano: in state", () => {
    localStorage.setItem("fret-navigator-settings", JSON.stringify(v3()));
    const before = JSON.stringify(state.load());
    state.setInstrument("piano");
    assert.equal(state.getState().instrument, "piano");
    assert.equal(state.getActiveTuning(), null, "the piano has no tuning");
    state.setTuning("drop-d"); // ignored: nothing to retune
    state.setInstrument("ukulele");
    assert.equal(JSON.stringify(state.getState()), before);
  });

  test("AC-8.5.2 — Settings saved before this feature load unchanged with 88 keys", () => {
    const saved = v3();
    localStorage.setItem("fret-navigator-settings", JSON.stringify(saved));
    const restored = state.load();
    assert.equal(restored.keyCount, 88);
    const { schemaVersion, ...rest } = saved;
    for (const [field, value] of Object.entries(rest)) {
      assert.deepEqual(restored[field], value, `${field} survives`);
    }
    // Older payloads still walk the whole chain: a v2 one arrives with 88 keys too.
    const { instrument, tunings, ...v2 } = saved;
    localStorage.setItem(
      "fret-navigator-settings",
      JSON.stringify({ ...v2, schemaVersion: 2, tuning: tunings.guitar })
    );
    const fromV2 = state.load();
    assert.equal(fromV2.keyCount, 88);
    assert.equal(fromV2.tunings.guitar.presetId, "dadgad");
    state.save();
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).schemaVersion, 6);
  });

  test("AC-8.5.3 — Saved settings with an impossible key count fall back safely", () => {
    for (const keyCount of [0, 54, 88.5, "88", null, 120]) {
      localStorage.setItem(
        "fret-navigator-settings",
        JSON.stringify({ ...v3(), schemaVersion: 4, instrument: "piano", keyCount })
      );
      const restored = state.load();
      assert.equal(restored.instrument, "guitar", `keyCount ${JSON.stringify(keyCount)} falls back`);
      assert.equal(restored.keyCount, 88);
      assert.equal(restored.root, "C");
    }
    // The setter refuses a non-standard size outright.
    state.setKeyCount(61);
    state.setKeyCount(60);
    assert.equal(state.getState().keyCount, 61);
  });
});

describe("piano key colours state (feature 009)", () => {
  const v4 = () => ({
    schemaVersion: 4,
    instrument: "piano",
    tunings: {
      guitar: { presetId: "dadgad", customOpenPitchClasses: null, customOpenOctaves: null },
      ukulele: { presetId: "uke-canadian-d", customOpenPitchClasses: null, customOpenOctaves: null },
    },
    root: "A",
    accidentalPreference: "sharp",
    scaleId: "dorian",
    chordRootOffset: 5,
    chordQualityId: "major",
    viewMode: "chord",
    labelMode: "intervals",
    capoFret: 2,
    capoLabelMode: "relative",
    fretRange: { lowerBound: 2, upperBound: 14 },
    keyCount: 49,
  });

  test("AC-9.2.3 — Key colours start on", () => {
    localStorage.removeItem("fret-navigator-settings");
    assert.equal(state.load().keyHue, true);
    state.setKeyHue(false);
    assert.equal(state.getState().keyHue, false);
    state.setKeyHue("off"); // not a choice the toggle offers
    assert.equal(state.getState().keyHue, false, "only true or false is accepted");
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).keyHue, false, "saved");
    state.setKeyHue(true);
  });

  test("AC-9.3.2 — Settings saved before this feature load unchanged with key colours on", () => {
    const saved = v4();
    localStorage.setItem("fret-navigator-settings", JSON.stringify(saved));
    const restored = state.load();
    assert.equal(restored.keyHue, true);
    const { schemaVersion, ...rest } = saved;
    for (const [field, value] of Object.entries(rest)) {
      assert.deepEqual(restored[field], value, `${field} survives`);
    }
    state.save();
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).schemaVersion, 6);

    // A v3 payload walks the whole chain: 88 keys and key colours on.
    const { keyCount, ...v3 } = saved;
    localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v3, schemaVersion: 3 }));
    const fromV3 = state.load();
    assert.equal(fromV3.keyCount, 88);
    assert.equal(fromV3.keyHue, true);
    assert.equal(fromV3.scaleId, "dorian");
  });

  test("AC-9.3.3 — A saved key colours value that is neither on nor off falls back safely", () => {
    for (const keyHue of ["on", 1, null, undefined]) {
      localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v4(), schemaVersion: 5, keyHue }));
      const restored = state.load();
      assert.equal(restored.keyHue, true, `${JSON.stringify(keyHue)} falls back`);
      assert.equal(restored.instrument, "guitar", "to the defaults, as for any corrupt setting");
    }
    // A valid v5 payload loads as saved.
    localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v4(), schemaVersion: 5, keyHue: false }));
    assert.equal(state.load().keyHue, false);
  });
});

describe("chord extensions state (feature 010)", () => {
  const v5 = () => ({
    schemaVersion: 5,
    instrument: "ukulele",
    tunings: {
      guitar: { presetId: "dadgad", customOpenPitchClasses: null, customOpenOctaves: null },
      ukulele: { presetId: "uke-canadian-d", customOpenPitchClasses: null, customOpenOctaves: null },
    },
    root: "A",
    accidentalPreference: "sharp",
    scaleId: "dorian",
    chordRootOffset: 5,
    chordQualityId: "major",
    viewMode: "chord",
    labelMode: "intervals",
    capoFret: 2,
    capoLabelMode: "relative",
    fretRange: { lowerBound: 2, upperBound: 14 },
    keyCount: 49,
    keyHue: false,
  });

  test("AC-10.2.3 — Show extensions starts on: the default and the setter", () => {
    localStorage.removeItem("fret-navigator-settings");
    assert.equal(state.load().showExtensions, true);
    state.setShowExtensions(false);
    assert.equal(state.getState().showExtensions, false);
    state.setShowExtensions("off"); // not a choice the toggle offers
    assert.equal(state.getState().showExtensions, false, "only true or false is accepted");
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).showExtensions, false, "saved");
    state.setShowExtensions(true);
  });

  test("AC-10.3.2 — Settings saved before this feature load unchanged with extensions on", () => {
    const saved = v5();
    localStorage.setItem("fret-navigator-settings", JSON.stringify(saved));
    const restored = state.load();
    assert.equal(restored.showExtensions, true);
    const { schemaVersion, ...rest } = saved;
    for (const [field, value] of Object.entries(rest)) {
      assert.deepEqual(restored[field], value, `${field} survives`);
    }
    state.save();
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).schemaVersion, 6);

    // A v3 payload walks the whole chain: 88 keys, key colours on, extensions on.
    const { keyCount, keyHue, ...v3 } = saved;
    localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v3, schemaVersion: 3 }));
    const fromV3 = state.load();
    assert.equal(fromV3.keyCount, 88);
    assert.equal(fromV3.keyHue, true);
    assert.equal(fromV3.showExtensions, true);
    assert.equal(fromV3.scaleId, "dorian");
  });

  test("AC-10.3.3 — A saved Show extensions value that is neither on nor off falls back safely", () => {
    for (const showExtensions of ["on", 1, null, undefined]) {
      localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v5(), schemaVersion: 6, showExtensions }));
      const restored = state.load();
      assert.equal(restored.showExtensions, true, `${JSON.stringify(showExtensions)} falls back`);
      assert.equal(restored.instrument, "guitar", "to the defaults, as for any corrupt setting");
    }
    // A valid v6 payload loads as saved.
    localStorage.setItem("fret-navigator-settings", JSON.stringify({ ...v5(), schemaVersion: 6, showExtensions: false }));
    const restored = state.load();
    assert.equal(restored.showExtensions, false);
    assert.equal(restored.instrument, "ukulele");
    localStorage.removeItem("fret-navigator-settings");
    state.load();
  });
});
