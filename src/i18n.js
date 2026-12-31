"use strict";
/**
 * Staff language: Spanish, Portuguese (Brazil) and Haitian Creole for the Staff academy.
 * The player (IDD) side is always English. English is the source text. Translations sit in
 * src/staff-lang-*.js as rows of "English|es|pt|ht" and need native-speaker review.
 * Templates use {name} placeholders, for example "Step {n} of {total}".
 */
const practiceLanguage = (() => {
  const LANGS = [
    ["en", "English", "en-US"],
    ["es", "Español", "es-US"],
    ["pt", "Português", "pt-BR"],
    ["ht", "Kreyòl ayisyen", "ht-HT"]
  ];
  const KEY = "practiceworld.staff-language";
  const OLD_PLAYER_KEY = "practiceworld.language";
  let lang = "en",
    words = null;
  if (typeof localStorage !== "undefined") {
    try {
      // The player side went back to English only; drop the old whole-app language choice.
      localStorage.removeItem(OLD_PLAYER_KEY);
      const saved = localStorage.getItem(KEY);
      if (LANGS.some(([code]) => code === saved)) lang = saved;
    } catch {
      /* default English */
    }
  }
  const column = code => ({ es: 0, pt: 1, ht: 2 })[code];
  let rowCount = -1;
  /** The translations as a map from the English words, built again when more translation files have loaded. */
  function table() {
    // Translation files load on demand (src/loader.js), so rebuild when more rows arrive.
    const rows = globalThis.staffLanguageRows || [];
    if (rows.length !== rowCount) {
      words = null;
      rowCount = rows.length;
    }
    if (!words) {
      words = new Map();
      // Each row is English|Spanish|Portuguese|Haitian Creole; keep the rows with all four.
      for (const row of globalThis.staffLanguageRows || []) {
        const [en, ...rest] = row.split("|");
        if (en && rest.length === 3) words.set(en, rest);
      }
    }
    return words;
  }
  /** Puts the values in `vars` into the text's {name} places. Names without a value stay as they are. */
  const fill = (text, vars) =>
    vars ? String(text).replace(/\{(\w+)\}/g, (all, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : all)) : String(text);
  /**
   * Staff text in the chosen language.
   * @param {string} text English text or template.
   * @param {Object<string,string|number>} [vars] Values for {name} placeholders.
   * @param {string} [code] Language code; defaults to the saved staff language.
   * @returns {string}
   */
  function t(text, vars, code = lang) {
    if (typeof text !== "string") return text;
    const hit = code === "en" ? null : table().get(text);
    return fill(hit ? hit[column(code)] || text : text, vars);
  }
  const has = text => table().has(text);
  const info = () => LANGS.find(([code]) => code === lang);
  /** Choose the staff language and save it. With `keep` false it is only for now, and the saved choice stays (973). */
  function set(code, keep = true) {
    if (!LANGS.some(([c]) => c === code)) return false;
    lang = code;
    if (!keep) return true;
    try {
      localStorage.setItem(KEY, code);
    } catch {
      /* not saved */
    }
    return true;
  }
  /** Locale for dates in staff text. */
  const locale = () => info()[2];
  /** Choose only a supported on-device language, or null if none is available. */
  function voiceRoute() {
    try {
      const voices = globalThis.speechSynthesis?.getVoices() || [];
      const available = globalThis.practiceAudio?.voiceList;
      if (!available || !globalThis.SpeechSynthesisUtterance) return null;
      if (available(voices, info()[2]).length) return lang;
      if (available(voices, "en").length) return "en";
    } catch {
      /* Voices may not be ready on first load. */
    }
    return null;
  }
  /** The platform may still speak without enumerating local voices (notably Android Chrome). */
  function systemVoiceAvailable() {
    return !!globalThis.speechSynthesis && !!globalThis.SpeechSynthesisUtterance;
  }
  /** Read authored English strings, translating each for the selected voice. */
  function read(parts) {
    const route = voiceRoute();
    if (!route && !systemVoiceAvailable()) return false;
    const language = route || lang;
    const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
    const text = list.map(p => t(p, undefined, language)).join(" ");
    return globalThis.practiceAudio.readAuthored(text, { lang: language === "en" ? "en-US" : info()[2], systemDefault: !route });
  }
  /** True when the translation files are loaded (always true for English). */
  // A state can register its own rows before any core language files arrive.
  let coreLoaded = false;
  const ready = () => lang === "en" || coreLoaded;
  /** Load the translation files when a non-English language is chosen. */
  function prepare() {
    if (ready() || !globalThis.practiceLoader) return Promise.resolve();
    /** Once the translation files have loaded, staff text can switch language. */
    return globalThis.practiceLoader.loadAll(globalThis.practiceLoader.lazy.staffLanguage).then(() => {
      coreLoaded = true;
    });
  }
  return {
    LANGS,
    KEY,
    ready,
    prepare,
    voiceRoute,
    systemVoiceAvailable,
    current: () => lang,
    set,
    t,
    has,
    locale,
    read,
    htmlLang: () => info()[2].slice(0, 2),
    rows: () => table()
  };
})();
/** Short global helper for staff screens. */
function staffT(text, vars) {
  return practiceLanguage.t(text, vars);
}
if (typeof module === "object" && module.exports) module.exports = practiceLanguage;
globalThis.practiceLanguage = practiceLanguage;
globalThis.staffT = staffT;
