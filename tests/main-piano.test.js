// jsdom-based test for js/main.js per constitution Principle IV.
// Feature 008: a reload reopens the piano at the key count it was left on (AC-8.5.1), and
// the window's resize listener re-fits it between one and two rows (AC-8.3.4), and a piano
// recording that fails to load raises a banner naming the piano (AC-8.4.2). main.js is
// a side-effect bootstrap, so this lives in its own file — the reload IS the module
// import, against seeded settings.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { RecordingAudioContext, allBufferSources, sampleFetchMock } from "./helpers/web-audio-mock.js";

const dom = new JSDOM(
  `<!doctype html><html><body>
    <section id="controls">
      <div id="instrument-controls"></div>
      <div id="tuning-controls"></div>
      <div id="root-controls"></div>
      <div id="scale-controls"></div>
      <div id="label-mode-controls"></div>
      <div id="fret-range-controls"></div>
      <div id="key-count-controls" hidden></div>
      <div id="key-hue-controls" hidden></div>
      <div id="capo-controls"></div>
      <div id="chord-info"></div>
    </section>
    <section id="fretboard-container"><svg id="fretboard"></svg></section>
    <div id="custom-tuning-modal-root"></div>
    <div id="audio-error-banner" hidden></div>
  </body></html>`,
  { url: "http://localhost/" }
);
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
dom.window.AudioContext = RecordingAudioContext;
dom.window.Soundfont = { instrument: () => Promise.resolve({ play: () => {} }) };
const recordings = sampleFetchMock();
globalThis.fetch = recordings.fetch;

// A one-row-wide board to start with: 29 white keys of a 49-key piano at 40px each.
let boardWidth = 29 * 40;
Object.defineProperty(document.getElementById("fretboard-container"), "clientWidth", {
  configurable: true,
  get: () => boardWidth,
});

// The player left the app on a 49-key piano, with the guitar still remembering DADGAD.
localStorage.setItem(
  "fret-navigator-settings",
  JSON.stringify({
    schemaVersion: 4,
    instrument: "piano",
    tunings: {
      guitar: { presetId: "dadgad", customOpenPitchClasses: null, customOpenOctaves: null },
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
    keyCount: 49,
  })
);

await import("../src/js/main.js");

const rows = () => document.querySelectorAll(".piano-row").length;

describe("main.js bootstrap: piano mode (feature 008)", () => {
  test("AC-8.5.1 — The piano and its key count survive a reload", () => {
    assert.equal(document.getElementById("instrument-select").value, "piano");
    assert.equal(document.getElementById("key-count-select").value, "49");
    assert.equal(document.querySelectorAll(".piano-key").length, 49);
    assert.ok(document.getElementById("key-36"), "C2 is the lowest key");
    assert.ok(document.getElementById("key-84"), "C6 is the highest key");
    assert.equal(document.getElementById("key-count-controls").hidden, false);
    assert.equal(document.getElementById("capo-controls").hidden, true);
  });

  test("AC-8.3.4 — The keyboard re-fits when the screen size changes", () => {
    assert.equal(rows(), 1);
    const firstKey = document.getElementById("key-60");

    // Narrower than 29 white keys at the minimum width: two rows, without a reload.
    boardWidth = 400;
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    assert.equal(rows(), 2);

    // A resize that does not cross the threshold leaves the drawn keys alone.
    const twoRowKey = document.getElementById("key-60");
    assert.notEqual(twoRowKey, firstKey);
    boardWidth = 380;
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    assert.equal(document.getElementById("key-60"), twoRowKey);

    boardWidth = 1600;
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    assert.equal(rows(), 1);
  });

  test("AC-8.3.4 — The keyboard re-fits when the screen size changes: a resize on a stringed instrument leaves the fretboard alone", () => {
    const select = document.getElementById("instrument-select");
    select.value = "guitar";
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    const note = document.getElementById("note-s0-f0");
    boardWidth = 300;
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    assert.equal(document.getElementById("note-s0-f0"), note);
    assert.equal(rows(), 0);
  });

  test("AC-8.4.2 — The piano voice is a recorded grand piano, re-pitched to the exact note: a failed recording raises the piano's banner, and a retry clears it", async () => {
    const flush = () => new Promise((resolve) => setTimeout(resolve, 20));
    const banner = document.getElementById("audio-error-banner");
    const select = document.getElementById("instrument-select");
    select.value = "piano";
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    const key = document.getElementById("key-60");
    recordings.failing.add(new URL("../src/audio/piano/C4.mp3", import.meta.url).href);

    key.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    await flush();
    assert.equal(banner.hidden, false);
    assert.equal(banner.textContent, "Piano samples failed to load. Tap a key to retry.");

    recordings.failing.clear();
    const before = allBufferSources().length;
    key.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    await flush();
    assert.equal(banner.hidden, true, "cleared once the recording loads");
    assert.equal(allBufferSources().length, before + 1, "and middle C plays");
  });

  test("AC-9.3.1 — The key colours choice survives a reload", async () => {
    const select = document.getElementById("instrument-select");
    select.value = "piano";
    select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    const off = document.querySelectorAll(".key-hue-buttons button")[1];
    off.click();
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).keyHue, false, "saved");

    // The reload: a fresh bootstrap over the same saved settings.
    for (const id of ["key-hue-controls", "key-count-controls", "instrument-controls"]) document.getElementById(id).textContent = "";
    await import("../src/js/main.js?reload");
    const buttons = [...document.querySelectorAll(".key-hue-buttons button")];
    assert.deepEqual(buttons.map((b) => b.getAttribute("aria-pressed")), ["false", "true"], "reopens with Off pressed");
    assert.equal(document.querySelectorAll(".piano-key[data-hue]").length, 0, "and plain keys");
  });

  test("AC-10.3.1 — The Show extensions choice survives a reload", async () => {
    document.querySelector('.view-mode-buttons button[data-view="chord"]').click();
    assert.ok(document.querySelectorAll(".note.is-extension").length > 0, "on to begin with");
    document.querySelectorAll(".show-extensions-buttons button")[1].click(); // Off
    assert.equal(JSON.parse(localStorage.getItem("fret-navigator-settings")).showExtensions, false, "saved");

    // The reload: a fresh bootstrap over the same saved settings.
    document.getElementById("chord-info").textContent = "";
    await import("../src/js/main.js?reload-extensions");
    const buttons = [...document.querySelectorAll(".show-extensions-buttons button")];
    assert.ok(buttons.length >= 2, "Chord view reopens with the toggle");
    assert.deepEqual(buttons.slice(0, 2).map((b) => b.getAttribute("aria-pressed")), ["false", "true"], "reopens with Off pressed");
    assert.equal(document.querySelectorAll(".note.is-extension").length, 0, "and plain ghost dots");
    assert.ok(document.querySelectorAll(".note.is-ghost").length > 0);
  });
});
