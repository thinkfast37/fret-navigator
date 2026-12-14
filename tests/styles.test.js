// Source-level checks for css/styles.css per UAT round 2 section E (FR-052).
// These are not jsdom/DOM tests - they assert against the stylesheet TEXT
// itself, since jsdom in the other test files never loads styles.css (no
// computed-style resolution is available there). This is the appropriate,
// lightweight way to hard-gate "colors live in exactly one place" for a
// plain-CSS project with no build step.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { fileURLToPath } from "node:url";

const cssPath = fileURLToPath(new URL("../src/css/styles.css", import.meta.url));
const css = readFileSync(cssPath, "utf8");

function rootBlock() {
  const match = css.match(/:root\s*\{([\s\S]*?)\}/);
  assert.ok(match, "expected a :root block in styles.css");
  return match[1];
}

describe("design tokens (UAT round 2 section E, FR-052)", () => {
  test("every color outside :root is a var() reference - no raw hex literal remains", () => {
    const withoutRoot = css.replace(/:root\s*\{[\s\S]*?\}/, "");
    const hexLiterals = withoutRoot.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    assert.deepEqual(hexLiterals, []);
  });

  test("the new UI-accent tokens exist in :root with their pre-refactor values unchanged", () => {
    const root = rootBlock();
    assert.match(root, /--color-root-accent:\s*#ffd54a;/);
    assert.match(root, /--color-error-bg:\s*#7a2323;/);
    assert.match(root, /--color-error-text:\s*#fff;/);
    // --color-text-on-bright aliases --color-bg, which is already #14171c.
    assert.match(root, /--color-text-on-bright:\s*var\(--color-bg\);/);
    assert.match(root, /--color-bg:\s*#14171c;/);
  });

  test("the root-button selected-state rule uses the shared --role-1 token (FR-051), not --color-root-accent", () => {
    // (Updated 2026-09-07 with feature 005 FR-301: the token FR-051 shares is
    // now the single --role-1, the bright/dark pair having been collapsed.)
    const match = css.match(/\.root-buttons button\[aria-pressed="true"\]\s*\{([^}]*)\}/);
    assert.ok(match);
    assert.match(match[1], /var\(--role-1\)/);
    assert.doesNotMatch(match[1], /--color-root-accent/);
  });

  test("the capo indicator uses its own token, distinct from the nut's", () => {
    const nut = css.match(/\.nut-line\s*\{([^}]*)\}/);
    const capo = css.match(/\.capo-line\s*\{([^}]*)\}/);
    assert.ok(nut && capo);
    assert.doesNotMatch(capo[1], /var\(--color-fg\)/); // nut's color token
    assert.match(capo[1], /var\(--color-capo-indicator\)/);
  });
});

describe("Buy Me a Coffee link (UAT round 2 section F, FR-053)", () => {
  const htmlPath = fileURLToPath(new URL("../src/index.html", import.meta.url));
  const html = readFileSync(htmlPath, "utf8");

  test("links to the correct URL, opening in a new tab with safe rel attributes", () => {
    const match = html.match(/<a\s+href="https:\/\/buymeacoffee\.com\/stevetakadimi"[^>]*>/);
    assert.ok(match, "expected a link to https://buymeacoffee.com/stevetakadimi");
    assert.match(match[0], /target="_blank"/);
    assert.match(match[0], /rel="noopener noreferrer"/);
  });

  test("uses the exact specified link text", () => {
    assert.match(html, /☕ Enjoying Fret Navigator\? Buy me a coffee →/);
  });

  test("is placed inside the existing credits footer, not a new visual pattern", () => {
    const footerMatch = html.match(/<footer id="credits">([\s\S]*?)<\/footer>/);
    assert.ok(footerMatch);
    assert.match(footerMatch[1], /buymeacoffee\.com\/stevetakadimi/);
  });
});

describe("Reset audio button (AC-1.8.7)", () => {
  test("AC-1.8.7/1 — A Reset audio button sits in the footer beside the credit line", () => {
    const htmlPath = fileURLToPath(new URL("../src/index.html", import.meta.url));
    const doc = new JSDOM(readFileSync(htmlPath, "utf8")).window.document;
    const button = doc.querySelector("footer#credits button#audio-reset");
    assert.ok(button, "expected #audio-reset inside footer#credits");
    assert.equal(button.getAttribute("type"), "button");
    assert.match(button.textContent, /Reset audio/);
  });
});

// ---- Feature 005: display overhaul (T501/T502, P-401/P-402) ----

const ROLE_IDS_005 = ["1", "b2", "2", "b3", "3", "4", "4s5b", "5", "b6", "6", "b7", "7"];

function roleToken(id) {
  const m = rootBlock().match(new RegExp(`--role-${id}:\\s*(#[0-9a-fA-F]{6});`));
  assert.ok(m, `expected a --role-${id} token in :root`);
  return m[1];
}

function relativeLuminance(hex) {
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrastRatio(hexA, hexB) {
  const [a, b] = [relativeLuminance(hexA), relativeLuminance(hexB)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("unified degree palette (feature 005, FR-301/FR-302/FR-303)", () => {
  test("AC-5.1.1 — Each degree role has exactly one color, used identically in both views", () => {
    // The bright/dark variant pair is gone...
    assert.doesNotMatch(css, /--role-[\w]+-bright/);
    assert.doesNotMatch(css, /--role-[\w]+-dark/);
    // ...each role has exactly one token...
    for (const id of ROLE_IDS_005) roleToken(id);
    // ...and no chord-view rule re-fills a role with a different color: the
    // only fill rule per role is the shared one.
    for (const id of ROLE_IDS_005) {
      const fillRules = css.match(new RegExp(`\\.note\\.role-${id}(?![\\w-])[^{]*\\{[^}]*fill:[^}]*\\}`, "g")) || [];
      assert.equal(fillRules.length, 1, `role-${id} must have exactly one fill rule`);
      assert.doesNotMatch(fillRules[0], /is-chord-tone/);
    }
  });

  test("AC-5.1.2 — Note labels meet WCAG AA contrast on every role color", () => {
    const labelColor = "#ffffff"; // bold white labels on colored fills (R-502)
    assert.match(css, /--color-note-label:\s*#fff(?:fff)?;/);
    for (const id of ROLE_IDS_005) {
      const ratio = contrastRatio(roleToken(id), labelColor);
      assert.ok(ratio >= 4.5, `--role-${id} ${roleToken(id)} vs white label: ${ratio.toFixed(2)} < 4.5`);
    }
  });

  test("AC-5.1.3 — Chord tones are marked by ring and size, never by a color swap", () => {
    const ring = css.match(/\.note\.is-chord-tone \.note-marker\s*\{([^}]*)\}/);
    assert.ok(ring, "expected an .is-chord-tone marker rule");
    assert.match(ring[1], /stroke:/);
    assert.match(ring[1], /stroke-width:/);
    assert.match(ring[1], /r:/); // larger radius = the size cue
    assert.doesNotMatch(ring[1], /fill:/); // never a color swap
    // Root + chord tone keeps the root's accent ring (edge case).
    const rootRing = css.match(/\.note\.is-chord-tone\.is-root \.note-marker\s*\{([^}]*)\}/);
    assert.ok(rootRing);
    assert.match(rootRing[1], /var\(--color-root-accent\)/);
  });
});

describe("out-of-scale chord tones (feature 003, FR-104)", () => {
  // Source-level, because the marker was hidden by a CASCADE defect that no
  // jsdom test can see: fretboard.js sets .is-chord-tone on out-of-scale
  // positions correctly, but the "non-diatonic notes are plain text only"
  // rule matched them too and blanked the circle at equal specificity.
  test("AC-3.2.2 — Chord view fully renders only the chord's tones: out-of-scale chord tones keep their marker circle", () => {
    const hidingRules =
      css.match(/\.note[^{,]*:not\(\.is-diatonic\)[^{,]*\.note-marker\s*\{[^}]*display:\s*none[^}]*\}/g) || [];
    for (const rule of hidingRules) {
      assert.match(
        rule.slice(0, rule.indexOf("{")),
        /:not\(\.is-chord-tone\)/,
        `a rule that hides non-diatonic markers must exempt chord tones, or an out-of-scale chord tone renders as bare text: ${rule}`
      );
    }
    // ...and nothing else blanks the marker for a chord tone.
    assert.doesNotMatch(css, /\.note\.is-chord-tone[^{]*\.note-marker\s*\{[^}]*display:\s*none/);
  });

  test("AC-3.2.2 — Chord view fully renders only the chord's tones: out-of-scale chord tones are filled neutral, white-labelled", () => {
    const fill = css.match(/\.note\.is-chord-tone:not\(\.is-diatonic\) \.note-marker\s*\{([^}]*)\}/);
    assert.ok(fill, "expected a neutral fill rule for out-of-scale chord tones");
    assert.match(fill[1], /fill:\s*var\(--color-neutral\)/);
    // The label sits on that fill and must stay readable (the AC-5.1.2 bar).
    const neutral = rootBlock().match(/--color-neutral:\s*(#[0-9a-fA-F]{3,8});/);
    assert.ok(neutral, "expected --color-neutral in :root");
    const ratio = contrastRatio(neutral[1], "#ffffff");
    assert.ok(ratio >= 4.5, `--color-neutral ${neutral[1]} vs white label: ${ratio.toFixed(2)} < 4.5`);
  });
});

describe("TV layout + bounded chord selects (feature 005, FR-304/FR-305)", () => {
  test("AC-5.2.1 — Wide viewports get compact controls and a fretboard-first layout", () => {
    // The ≥768px no-scroll layout keeps the fretboard as the growing region...
    const noScroll = css.match(/@media \(min-width: 768px\)\s*\{([\s\S]*?)\n\}/);
    assert.ok(noScroll);
    assert.match(noScroll[1], /#fretboard-container\s*\{[^}]*flex:\s*1 1 auto/);
    // ...and a ≥1280px tier compacts the control strip.
    const tv = css.match(/@media \(min-width: 1280px\)\s*\{([\s\S]*?)\n\}/);
    assert.ok(tv, "expected a min-width: 1280px compact tier");
    assert.match(tv[1], /#controls\s*\{[^}]*gap:/);
    assert.match(tv[1], /\.control-label\s*\{[^}]*font-size:/);
    assert.match(tv[1], /#controls select[^{]*\{[^}]*font-size:/);
  });

  test("AC-5.2.2 — Short viewports get compact controls and a fretboard-first layout", () => {
    const open = "@media (min-width: 768px) and (max-height: 600px) {";
    const start = css.indexOf(open);
    assert.ok(start >= 0, "expected a short-viewport tier inside the no-scroll width");
    const short = css.slice(start + open.length, css.indexOf("\n}", start));
    // Header, control strip and footer all compact...
    assert.match(short, /header h1\s*\{[^}]*font-size:/);
    assert.match(short, /#controls\s*\{[^}]*gap:/);
    assert.match(short, /\.control-label\s*\{[^}]*font-size:/);
    assert.match(short, /#controls select[^{]*\{[^}]*font-size:/);
    assert.match(short, /footer#credits\s*\{[^}]*font-size:/);
    // ...the stacked groups are laid side by side...
    assert.match(short, /#fret-range-controls[^{]*\{[^}]*display:\s*grid/);
    // ...without overriding the `hidden` attribute that removes the stringed-only
    // controls in Piano mode: every #controls child given a display here is guarded.
    for (const [selectors] of short.matchAll(/([^{}]+)\{[^}]*display:\s*(?:grid|flex)/g)) {
      for (const sel of selectors.split(",").map((x) => x.trim()).filter((x) => /^#controls > #/.test(x))) {
        assert.match(sel, /:not\(\[hidden\]\)$/, `${sel} would un-hide a hidden control group`);
      }
    }
    // ...and the tier sits after the base rules it tightens, or the cascade drops it.
    for (const base of ["\n.fret-range-thumb {", "\n.chord-summary {", "\n#chord-root-select,\n#chord-quality-select {\n  max-width: 12rem"]) {
      const at = css.lastIndexOf(base);
      assert.ok(at >= 0 && at < start, `short tier must come after ${base.trim()}`);
    }
  });

  test("AC-5.3.1 — Chord picker dropdowns have a bounded width", () => {
    const rules = css.match(/#chord-root-select,\s*#chord-quality-select\s*\{[^}]*\}/g) || [];
    assert.ok(rules.length >= 1, "expected a shared width rule for the chord selects");
    for (const rule of rules) assert.match(rule, /max-width:/);
    assert.ok(rules.some((rule) => /text-overflow:\s*ellipsis/.test(rule)));
  });
});

// ---- Feature 006: gesture-scoped fret-range slider motion (T605) ----

describe("fret-range slider motion (feature 006)", () => {
  test("AC-6.4.3 — The tap animates, the drag does not", () => {
    // The tap's travel: handles and fill carry a position transition.
    const transition = css.match(
      /\.fret-range-fill,\s*\n\s*\.fret-range-thumb\s*\{([\s\S]*?)\}/
    );
    assert.ok(transition, "expected a shared transition rule for the fill and thumbs");
    assert.match(transition[1], /transition:\s*left\s/, "handle position must transition");
    assert.match(transition[1], /width/, "the fill's width must transition with it");

    // The drag: the transition is suppressed for the length of the gesture, so
    // the handle tracks the pointer exactly rather than lagging behind it.
    const dragging = css.match(
      /\.fret-range-slider\.is-dragging[\s\S]*?\{([\s\S]*?)\}/
    );
    assert.ok(dragging, "expected an .is-dragging suppression rule");
    assert.match(dragging[1], /transition:\s*none/);

    // The whole padded slider box is the tap target (AC-6.4.1), not the 4px track.
    const sliderRule = css.match(/\.fret-range-slider\s*\{([\s\S]*?)\}/);
    assert.match(sliderRule[1], /cursor:\s*pointer/);
    assert.match(sliderRule[1], /touch-action:\s*none/);
  });

  test("motion respects prefers-reduced-motion", () => {
    const reduced = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?\n\})/);
    assert.ok(reduced, "expected a prefers-reduced-motion block");
    assert.match(reduced[1], /transition:\s*none/);
  });
});

// ---- Feature 009: piano key colours (T901, P-801) ----

describe("piano key colours (feature 009, R-901)", () => {
  // color-mix(in srgb, A p%, B): a straight per-channel mix of the sRGB values.
  function mix(hexA, percent, hexB) {
    const ch = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
    const out = [1, 3, 5].map((i) => Math.round((ch(hexA, i) * percent + ch(hexB, i) * (100 - percent)) / 100));
    return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }
  function token(name) {
    const m = rootBlock().match(new RegExp(`--${name}:\\s*([^;]+);`));
    assert.ok(m, `expected --${name} in :root`);
    return m[1].trim();
  }
  const percent = (name) => Number(token(name).replace("%", ""));

  test("AC-9.1.2 — White keys take a light tint and black keys a deep shade", () => {
    const white = token("color-piano-white");
    const black = token("color-piano-black");
    const strengths = {
      whiteFull: percent("piano-hue-white"),
      blackFull: percent("piano-hue-black"),
      whiteFaint: percent("piano-hue-white-faint"),
      blackFaint: percent("piano-hue-black-faint"),
    };
    for (const [name, value] of Object.entries(strengths)) assert.ok(value > 0 && value < 100, `${name} is a share`);
    assert.ok(strengths.whiteFaint < strengths.whiteFull && strengths.blackFaint < strengths.blackFull, "ghosts are fainter");

    // Every tinted white key is lighter than every tinted black key, for every role.
    const whiteTints = ROLE_IDS_005.flatMap((id) => [mix(roleToken(id), strengths.whiteFull, white), mix(roleToken(id), strengths.whiteFaint, white)]);
    const blackTints = ROLE_IDS_005.flatMap((id) => [mix(roleToken(id), strengths.blackFull, black), mix(roleToken(id), strengths.blackFaint, black)]);
    const darkestWhite = Math.min(...whiteTints.map(relativeLuminance));
    const lightestBlack = Math.max(...blackTints.map(relativeLuminance));
    assert.ok(darkestWhite > lightestBlack * 2, `white tints (≥ ${darkestWhite.toFixed(3)}) stay well above black (≤ ${lightestBlack.toFixed(3)})`);

    // Each role maps to its own token, and each fill mixes towards its key's plain colour.
    for (const id of ROLE_IDS_005) {
      assert.match(css, new RegExp(`\\.piano-key\\[data-hue-role="${id}"\\]\\s*\\{\\s*--key-hue:\\s*var\\(--role-${id}\\);`));
    }
    const fills = [
      ["white", "full", "piano-hue-white", "color-piano-white"],
      ["black", "full", "piano-hue-black", "color-piano-black"],
      ["white", "faint", "piano-hue-white-faint", "color-piano-white"],
      ["black", "faint", "piano-hue-black-faint", "color-piano-black"],
    ];
    for (const [keyColour, hue, strength, plain] of fills) {
      const rule = new RegExp(
        `\\.piano-key-${keyColour}\\[data-hue="${hue}"\\] \\.piano-key-body\\s*\\{\\s*fill:\\s*color-mix\\(in srgb, var\\(--key-hue\\) var\\(--${strength}\\), var\\(--${plain}\\)\\);`
      );
      assert.match(css, rule, `${keyColour} ${hue}`);
    }
  });
});

// ---- Feature 010: chord extension markers (T1001, P-901) ----

describe("chord extension markers (feature 010, R-1002)", () => {
  const token = (name) => {
    const m = rootBlock().match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6});`));
    assert.ok(m, `expected --${name} as a hex colour in :root`);
    return m[1];
  };
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = css.match(new RegExp(`(?:^|\\})\\s*(?:/\\*[\\s\\S]*?\\*/\\s*)?${escaped}\\s*\\{([^}]*)\\}`));
    assert.ok(m, `expected a rule for ${selector}`);
    return m[1];
  };
  const radius = (selector) => {
    const m = rule(selector).match(/\br:\s*([\d.]+);/);
    assert.ok(m, `expected an r in ${selector}`);
    return Number(m[1]);
  };

  test("AC-10.1.3 — Extension markers are smaller and gray", () => {
    const fill = token("color-extension-fill");
    const border = token("color-extension-border");
    const text = token("color-extension-text");

    // Three distinct grays: each has (near-)equal channels.
    assert.equal(new Set([fill, border, text]).size, 3);
    for (const hex of [fill, border, text]) {
      const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      assert.ok(Math.max(...channels) - Math.min(...channels) <= 16, `${hex} is a gray`);
    }
    // Dark fill, lighter border, light text; the label is readable on the fill.
    assert.ok(relativeLuminance(fill) < relativeLuminance(border) && relativeLuminance(border) < relativeLuminance(text));
    assert.ok(relativeLuminance(fill) < 0.05, "the fill is dark");
    assert.ok(contrastRatio(text, fill) >= 4.5, `label contrast ${contrastRatio(text, fill).toFixed(2)}`);

    // The marker and label take the tokens, at full opacity (a ghost dot is 0.22).
    const marker = rule(".note.is-ghost.is-extension .note-marker");
    assert.match(marker, /fill:\s*var\(--color-extension-fill\);/);
    assert.match(marker, /stroke:\s*var\(--color-extension-border\);/);
    assert.match(marker, /opacity:\s*1;/);
    assert.match(rule(".note.is-ghost.is-extension .note-label"), /fill:\s*var\(--color-extension-text\);/);

    // Smaller than a chord tone, on the fretted boards and on both kinds of key.
    assert.ok(radius(".note.is-ghost.is-extension .note-marker") < radius(".note.is-chord-tone .note-marker"));
    assert.ok(radius(".piano-key .note.is-ghost.is-extension .note-marker") < radius(".piano-key-white .note.is-chord-tone .note-marker"));
    assert.ok(radius(".piano-key-black .note.is-ghost.is-extension .note-marker") < radius(".piano-key-black .note.is-chord-tone .note-marker"));
    // And bigger than the plain ghost dot it replaces, so its label fits.
    assert.ok(radius(".note.is-ghost.is-extension .note-marker") > radius(".note.is-ghost .note-marker"));

    // The piano's rules outrank the keys' own ghost rules, which set fill and opacity.
    const pianoMarker = rule(".piano-key .note.is-ghost.is-extension .note-marker");
    assert.match(pianoMarker, /fill:\s*var\(--color-extension-fill\);/);
    assert.match(pianoMarker, /opacity:\s*1;/);
  });
});
