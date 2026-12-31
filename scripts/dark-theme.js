"use strict";
/**
 * Makes the dark theme's colors from the light ones. The build writes them to dark.css, which the app downloads only when
 * someone chooses Dark. Every rule in styles/ that sets a color gets a twin under html.theme-dark, in the same order and
 * with the same strength over its neighbors, so the same rule wins in both themes.
 *
 * Colors move by what they do, in OKLCH, where equal steps look equal:
 *  - a light surface becomes a dark one, and a dark surface with light words stays dark, a little lifted
 *  - dark words become light, and light words stay light
 *  - lines follow the words or the surfaces, whichever they were closer to
 * Pictures, and the white plates that line drawings need, keep their colors.
 */
const fs = require("node:fs");
const path = require("node:path");
const { read } = require("./styles.js");

/* ---- Color math ---- */
const NAMED = { white: "#ffffff", black: "#000000" };
const COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b/gi;
/** Keeps a number between two others. */
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
/** "#rgb", "#rrggbbaa", "rgba(…)" or a name to [r, g, b, alpha], each from 0 to 1. */
function parse(text) {
  const t = (NAMED[text.toLowerCase()] || text).toLowerCase();
  if (t[0] === "#") {
    const full = t.length <= 5 ? [...t.slice(1)].map(c => c + c).join("") : t.slice(1);
    const [r, g, b, a = 255] = full.match(/../g).map(h => parseInt(h, 16));
    return [r / 255, g / 255, b / 255, a / 255];
  }
  const [r, g, b, a = 1] = t
    .slice(t.indexOf("(") + 1, -1)
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(v => (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v)));
  return [r / 255, g / 255, b / 255, a];
}
/** A screen's number for red, green or blue as real light, and back. Contrast is worked out with real light. */
const toLinear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** The same value back to how a screen writes it. */
const toSrgb = c => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
/** How bright a color looks. Green counts most and blue least. */
const luminance = ([r, g, b]) => 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
/** A color as lightness, strength and hue. Lightness can then be turned around while the hue stays. */
function toLch([r, g, b]) {
  const [R, G, B] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B),
    m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B),
    s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    X = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, X), Math.atan2(X, A)];
}
/** Back to [r, g, b]. A color the screen can't show loses strength until it fits. */
function fromLch([L, C, H]) {
  // A little less strong each time, until the color is one a screen can show.
  for (let c = C; ; c *= 0.92) {
    const A = c * Math.cos(H),
      X = c * Math.sin(H);
    const l = (L + 0.3963377774 * A + 0.2158037573 * X) ** 3,
      m = (L - 0.1055613458 * A - 0.0638541728 * X) ** 3,
      s = (L - 0.0894841775 * A - 1.291485548 * X) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
    if (c < 0.004 || rgb.every(v => v > -0.0005 && v < 1.0005)) return rgb.map(v => clamp(toSrgb(clamp(v, 0, 1)), 0, 1));
  }
}
/** A color as it is written in the style sheet. */
const hex = ([r, g, b], a) =>
  "#" +
  [r, g, b, ...(a < 1 ? [a] : [])]
    .map(v =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0")
    )
    .join("");

/** The blue of the header, for grays: a dark gray with a little of it looks like night, not like soot. */
const NIGHT = (258 * Math.PI) / 180;
/** Darker than this carries white words at 4.5 to 1. */
const DARK = 0.183;
/** One color for one job: page, surface, words or line. */
function turn(text, job) {
  const [r, g, b, a] = parse(text),
    Y = luminance([r, g, b]);
  let [L, C, H] = toLch([r, g, b]);
  const gray = C < 0.025;
  if (job === "page") {
    [L, C, H] = [0.17, 0.022, NIGHT];
  } else if (job === "surface") {
    if (Y > DARK) {
      L = 0.225 + (1 - L) * 0.72;
      C = gray ? 0.024 : clamp(C * 0.95, 0.03, 0.075);
    } else {
      L = 0.3 + L * 0.3;
      C *= 0.95;
    }
    if (gray) H = NIGHT;
  } else if (job === "words") {
    if (Y > 0.27) return text;
    L = 0.97 - L * 0.26;
    C = clamp(C, 0, 0.1);
  } else {
    // Lines
    if (Y > 0.27) {
      L = 0.37 + (1 - L) * 0.7;
      C = clamp(C, 0.02, 0.07);
    } else {
      L = 0.9 - L * 0.28;
      C = clamp(C, 0, 0.12);
    }
    if (gray) H = NIGHT;
  }
  return hex(fromLch([L, C, H]), a);
}

/* ---- Reading the styles ---- */
/** Splits on `mark` outside brackets and quotes. */
function split(text, mark) {
  const out = [];
  let depth = 0,
    quote = "",
    from = 0;
  // Letter by letter, so a comma or a colon inside quotes or brackets doesn't end a part too early.
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote && text[i - 1] !== "\\") quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === mark && !depth) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  out.push(text.slice(from));
  return out.map(s => s.trim()).filter(Boolean);
}
/** A plain tree: {head, body: "declarations"} for rules and {head, rules: […]} for groups such as @media. */
function tree(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let at = 0;
  /** Splits the style sheet into rules, each with its selector and the colors it sets. */
  function rules() {
    const out = [];
    // From one rule to the next.
    while (at < text.length) {
      const open = text.indexOf("{", at),
        close = text.indexOf("}", at);
      if (open < 0 || (close >= 0 && close < open)) {
        at = close + 1;
        break;
      }
      const head = text.slice(at, open).split(";").pop().trim().replace(/\s+/g, " ");
      at = open + 1;
      if (/^@(media|supports|layer|container)/.test(head)) out.push({ head, rules: rules() });
      else {
        let depth = 1,
          i = at,
          quote = "";
        // Finds the bracket that closes this block, also when there are rules inside it.
        for (; depth; i++) {
          const c = text[i];
          if (quote) {
            if (c === quote && text[i - 1] !== "\\") quote = "";
          } else if (c === '"' || c === "'") quote = c;
          else if (c === "{") depth++;
          else if (c === "}") depth--;
        }
        if (head[0] !== "@") out.push({ head, body: text.slice(at, i - 1) });
        at = i;
      }
    }
    return out;
  }
  return rules();
}

/* ---- What each declaration colors ---- */
/** What a color is used for: a surface, words or a line. Each turns dark in its own way. */
const jobOf = prop =>
  /^background/.test(prop)
    ? "surface"
    : /^(color|-webkit-text-fill-color|caret-color|text-decoration(-color)?)$/.test(prop)
      ? "words"
      : /^(border(-(top|right|bottom|left|inline|block)(-(start|end))?)?(-(color|width|style))?|outline(-(color|width|style))?|accent-color)$/.test(
            prop
          )
        ? "line"
        : prop === "box-shadow"
          ? "shadow"
          : null;
const SUFFIX = { surface: "-surface", words: "-words", line: "-line", shadow: "-line", page: "-surface" };

/** One value, with its colors turned. Variables point to their twin for the same job. */
function turnValue(value, job, variables) {
  const withVariables = value.replace(/var\((--[\w-]+)/g, (all, name) => (variables.has(name) ? "var(" + name + SUFFIX[job] : all));
  return withVariables.replace(COLOR, (color, at) => {
    if (/url\([^)]*$/.test(withVariables.slice(0, at)) || /[\w-]$/.test(withVariables.slice(0, at))) return color;
    if (job !== "shadow") return turn(color, job);
    // A soft shadow stays a shadow. A hard colored edge is a line.
    const [r, g, b, a] = parse(color);
    return a < 0.6 || luminance([r, g, b]) < 0.03 ? color : turn(color, "line");
  });
}

/** Selectors whose colors belong to a picture or to the header, which styles/dark.css colors itself. */
const KEEP = [
  /(^|[\s>+~(])(svg|img|video|canvas|picture|path|circle|rect|text)([.:#[][^\s>+~]*)?$/,
  /\.(vs-pic|now-strip-pic|own-photo|swatch|color-dot|qr|talk-cell)\b[^\s>+~]*$/,
  /\.talk-legend li$/,
  /(^|[\s>+~])header\b/,
  // The color behind the words that are read now. It keeps its own dark letters.
  /::highlight/,
  // Game boards, paint, and the pins and dots that sit on top of a picture.
  /\.(map-pin|map-name|sign-picture|room-spot|room-painting|body-dot|four-board|checkers-board|paint-(page|thumb|kept)|mosaic-swatch|gallery-frame)\b/
];
/** The selector without what it leaves out or only peeks at, so ":not(.paint-tile)" is not taken for a paint tile. */
const bare = selector => selector.replace(/:(not|where|has)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, "");
/** Other themes, and the note for printing: they never meet the dark theme. */
const SKIP = /theme-(calm|contrast|dark)|::backdrop|\.print-sheet/;
/** The last part of a selector, which is the thing the rule is about. */
const lastPart = selector =>
  split(selector.replace(/[>+~]/g, " "), " ")
    .pop()
    .replace(/:[\w-]+(\(.*\))?/g, "");
/** The same selector, only in the dark theme, stronger by the same amount for every rule. */
const inDark = selector =>
  /^(html|:root)\b/.test(selector) ? selector.replace(/^(html|:root)/, "$1:is(html.theme-dark)") : "html.theme-dark " + selector;

/** The dark version of one rule, or nothing if it has no colors to change. */
function twin({ head, body }, variables) {
  const selectors = split(head, ",").filter(s => !SKIP.test(s));
  if (!selectors.length) return "";
  const groups = { keep: [], page: [], turn: [] };
  // Sorts the selectors: ones that keep their colors, the page itself, and the rest, which turn dark.
  for (const s of selectors) groups[KEEP.some(k => k.test(bare(s))) ? "keep" : /^(html|body)$/.test(lastPart(s)) ? "page" : "turn"].push(s);
  let out = "";
  // One dark rule for each of those groups that isn't empty.
  for (const [kind, list] of Object.entries(groups)) {
    if (!list.length) continue;
    const lines = [];
    // Each declaration in the rule, such as color:#13284a.
    for (const line of split(body, ";")) {
      const colon = line.indexOf(":"),
        prop = line.slice(0, colon).trim(),
        value = line.slice(colon + 1).trim();
      if (variables.has(prop)) {
        // A shared value gets one version for each use, because nobody can tell here how it will be used.
        for (const job of ["surface", "words", "line"])
          lines.push(prop + SUFFIX[job] + ":" + (kind === "keep" ? value : turnValue(value, job, variables)));
        continue;
      }
      const job = jobOf(prop);
      if (!job) continue;
      lines.push(prop + ":" + (kind === "keep" ? value : turnValue(value, kind === "page" && job === "surface" ? "page" : job, variables)));
    }
    if (lines.length) out += list.map(inDark).join(",") + "{" + lines.join(";") + "}\n";
  }
  return out;
}
/** The whole dark sheet for a set of styles. */
function make(css) {
  const rules = tree(css);
  const variables = new Set();
  /** Goes through every rule to find the colors that have a name. */
  const look = list => {
    // Looks for shared values that hold a color, also inside rules for one screen size.
    for (const r of list) {
      if (r.rules) look(r.rules);
      else
        // A line that starts with two dashes makes a shared value.
        for (const line of split(r.body, ";"))
          if (/^--[\w-]+\s*:/.test(line) && (line.match(COLOR) || [...line.matchAll(/var\((--[\w-]+)/g)].some(m => variables.has(m[1]))))
            variables.add(line.split(":")[0].trim());
    }
  };
  // Again until nothing new turns up: a shared value can point to another one, such as --ink to --look-ink.
  for (let known = -1; known < variables.size;) {
    known = variables.size;
    look(rules);
  }
  /** Every rule that has a dark twin, inside the same screen-size conditions. */
  const write = list =>
    list
      .map(r => {
        if (!r.rules) return twin(r, variables);
        if (/print|forced-colors/.test(r.head)) return "";
        const inner = write(r.rules);
        return inner && r.head + "{\n" + inner + "}\n";
      })
      .join("");
  return "/* Made by scripts/dark-theme.js from styles/. */\n@media screen{\n" + write(rules) + "}\n";
}
/** Everything in dark.css: the turned colors, then the few rules written by hand in styles/dark.css. */
const readAll = root => make(read(root)) + fs.readFileSync(path.join(root, "styles/dark.css"), "utf8");
module.exports = { make, turn, parse, luminance, tree, split, read: readAll };
