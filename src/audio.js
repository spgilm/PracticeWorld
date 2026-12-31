/**
 * audio.js — Shared speech routing, private-draft protection, visibility-aware spoken scans, cancellation generations and optional narration.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Speech controller and browser accessibility: private drafts require a local voice.
  function clean(s) {
    return String(s ?? "")
      .replace(/\s+/g, " ")
      .trim();
  }
  /** Splits text into parts of at most `limit` characters, at spaces, so long text is spoken in pieces. */
  function chunks(value, limit = 180) {
    if (!Number.isInteger(limit) || limit < 20 || limit > 500) throw Error("Invalid speech chunk limit");
    const words = clean(value).split(" ").filter(Boolean),
      out = [];
    let part = "";
    // Go through the words one by one, adding each to the current part until the next one would make it too long.
    for (const word of words) {
      if (word.length > limit) {
        if (part) {
          out.push(part);
          part = "";
        }
        // A single word longer than the limit is cut into pieces of exactly `limit` characters.
        for (let i = 0; i < word.length; i += limit) out.push(word.slice(i, i + limit));
      } else if (part.length + word.length + (part ? 1 : 0) > limit) {
        out.push(part);
        part = word;
      } else part += (part ? " " : "") + word;
    }
    if (part) out.push(part);
    return out;
  }
  /** An on-device voice for the language: an exact match first, then one with the same main language. */
  function localVoice(voices, lang = "en") {
    const normalize = value => value.toLowerCase().replaceAll("_", "-");
    const target = normalize(lang);
    return (
      voices.find(v => v.localService && normalize(v.lang) === target) ||
      voices.find(v => v.localService && normalize(v.lang).split("-")[0] === target.split("-")[0]) ||
      null
    );
  }
  const characters = Object.freeze({ Jordan: 0.94, Sam: 1.08, Alex: 0.88, Morgan: 1.12, Casey: 1.02, Riley: 0.98 });
  /** How high a character's voice is pitched. Anyone not in the list speaks at the normal pitch, 1. */
  function profile(name) {
    return Object.hasOwn(characters, name) ? characters[name] : 1;
  }
  /** The on-device voices for a language. Voices that need the internet are left out. */
  function voiceList(voices, lang = "en") {
    const prefix = new RegExp(
      "^" +
        String(lang)
          .slice(0, 2)
          .replace(/[^a-z]/gi, "") +
        "(?:-|_|$)",
      "i"
    );
    return Array.isArray(voices)
      ? voices.filter(v => v && v.localService === true && typeof v.lang === "string" && prefix.test(v.lang))
      : [];
  }
  /** The voice to use: the one the person picked (English only), then the device default, then a local one. */
  function chooseVoice(voices, name = "", lang = "en-US") {
    const english = /^en/i.test(lang),
      available = voiceList(voices, lang);
    return (
      (english && available.find(v => name && v.voiceURI === name)) ||
      available.find(v => v.default === true) ||
      localVoice(available, english ? "en-US" : lang)
    );
  }
  /** A sentence for Settings saying how many English voices this device has, or that it has none. */
  function voiceStatus(voices) {
    const count = voiceList(voices).length;
    return count
      ? count + " local English speech " + (count === 1 ? "voice is" : "voices are") + " available."
      : "No local English speech voice is available. Enable an offline English voice in your device settings.";
  }
  /** What a screen reader-style label says for a control: its name, then Unavailable or Selected when they apply. */
  function controlText(label, { disabled = false, pressed, checked, selected } = {}) {
    const parts = [clean(label)];
    if (disabled) parts.push("Unavailable");
    // Focus often arrives before the tap changes a choice. Don't announce a rejection for every unchosen option.
    if (pressed === true) parts.push("Selected");
    if (typeof checked === "boolean") parts.push(checked ? "On" : "Off");
    if (selected) parts.push("Current selection: " + clean(selected));
    return parts.filter(Boolean).join(". ");
  }
  /** Lines with blank ones and immediate repeats taken out. */
  function uniqueLines(lines) {
    const out = [];
    // Keep each line once, skipping blanks and a line that repeats the one just before it.
    for (const value of lines) {
      const t = clean(value);
      if (t && out.at(-1) !== t) out.push(t);
    }
    return out;
  }
  /** The device's own default English voice, used only for authored narration when no chosen local voice works. */
  function systemVoice(voices) {
    return (
      (Array.isArray(voices) ? voices : []).find(v => v && typeof v.lang === "string" && /^en(?:-|$)/i.test(v.lang) && v.default) ||
      (Array.isArray(voices) ? voices : []).find(v => v && typeof v.lang === "string" && /^en(?:-|$)/i.test(v.lang)) ||
      null
    );
  }
  // Generation ownership prevents canceled speech callbacks from resuming playback.
  function controller(synth, Utterance, notify = () => {}, events = {}) {
    let generation = 0,
      active = false,
      rate = 1,
      voiceId = "",
      allowSystem = false,
      // Kept so the browser doesn't drop a sentence halfway through.
      // eslint-disable-next-line no-unused-vars
      utterance = null;
    /** Stops speaking now. Counting up `generation` makes any part still queued ignore itself. */
    function stop() {
      generation++;
      active = false;
      utterance = null;
      try {
        synth?.cancel();
      } catch {}
      events.stop?.();
      globalThis.dispatchEvent?.(new CustomEvent("practice-speech-end"));
    }
    /**
     * Speak bounded chunks. Authored speech may use system default only after opt-in.
     * Failed startups try bounded eligible local alternatives; only authored speech may retry with the system default.
     * @param {string} text Transient message.
     * @param {object} settings Authored flag, character, tone and optional explicit system route.
     * @returns {boolean} Whether a playback request was admitted (not proof of audibility).
     */
    function speak(text, settings = {}) {
      stop();
      const parts = chunks(text);
      if (!parts.length) return false;
      if (!synth || !Utterance) {
        notify("Read-aloud is unavailable on this device.");
        return false;
      }
      const permitted = allowSystem && settings.authored === true;
      let voice = null,
        voices = [],
        alternatives = [];
      try {
        voices = synth.getVoices();
        voice = chooseVoice(voices, voiceId, settings.lang || "en-US");
        // Some Android voices are listed as local but never start. Only other eligible local voices
        // may retry private speech. Bound the number of distinct attempts, even with a long inventory.
        if (voice) {
          const seen = new Set([voice.voiceURI || voice]);
          /** Other local voices to try if the chosen one never starts, each once, so one broken voice can't block speech. */
          alternatives = voiceList(voices, settings.lang || "en-US")
            .filter(v => {
              const key = v.voiceURI || v;
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            })
            .slice(0, 4);
        }
      } catch {
        if (!permitted) {
          notify("Unable to inspect local speech voices.");
          return false;
        }
      }
      if (!voice && !permitted) {
        notify("No local English speech voice is available. Install or enable an offline English voice in your device settings.");
        return false;
      }
      // Omit voice entirely for the platform-default route; assigning a broken voice can prevent Android speech.
      if (permitted && !voice && settings.systemDefault !== true) voice = systemVoice(voices);
      let defaultRoute = permitted && (settings.systemDefault === true || !voice);
      const owner = generation;
      let i = 0;
      active = true;
      /** Ends this speech with a message, unless newer speech has already replaced it. */
      function fail(message) {
        if (owner !== generation) return;
        generation++;
        active = false;
        utterance = null;
        events.stop?.();
        globalThis.dispatchEvent?.(new CustomEvent("practice-speech-end"));
        notify(message);
      }
      /** Speaks the next part. When the parts run out it says speech is done. */
      function next() {
        if (owner !== generation) return;
        if (i >= parts.length) {
          active = false;
          utterance = null;
          events.complete?.();
          globalThis.dispatchEvent?.(new CustomEvent("practice-speech-end"));
          return;
        }
        const u = new Utterance(parts[i]);
        utterance = u;
        if (!defaultRoute && voice) u.voice = voice;
        u.lang = defaultRoute ? settings.lang || "en-US" : voice?.lang || settings.lang || "en-US";
        u.rate = settings.authored === true && settings.tone === "clear" ? Math.max(0.6, rate * 0.9) : rate;
        // One activity can be slower than the person's usual speed, which stays as it is (850).
        if (settings.pace) u.rate = Math.max(0.5, u.rate * settings.pace);
        u.pitch = profile(settings.character);
        u.volume = 1;
        /** As each word is spoken, tell the page which word it is, so it can be highlighted. */
        u.onboundary = event => {
          if (owner === generation && (!event.name || event.name === "word"))
            globalThis.dispatchEvent?.(new CustomEvent("practice-speech-word", { detail: { text: parts[i], index: event.charIndex } }));
        };
        let settled = false;
        let started = false;
        /** When a part fails to start, tries another voice or the device default once, then gives up with a message. */
        function retry() {
          if (settled || owner !== generation) return;
          settled = true;
          if (!defaultRoute && !started && (alternatives.length || permitted)) {
            if (alternatives.length) voice = alternatives.shift();
            else defaultRoute = true;
            try {
              synth.cancel();
            } catch {}
            next();
          } else {
            fail("Read-aloud stopped. Try Test recorded voice to distinguish speech synthesis from media output.");
            if (!started && i === 0 && settings.authored === true) events.fallback?.(text, settings);
          }
        }
        /** The voice really started: mark it, so a late start is not mistaken for a failure. */
        u.onstart = () => {
          if (owner === generation && !settled) {
            started = true;
            events.start?.(settings, !defaultRoute && voice?.localService === true ? voice : null);
          }
        };
        /** This part finished: move on to the next part, once. */
        u.onend = () => {
          if (settled || owner !== generation) return;
          settled = true;
          i++;
          next();
        };
        u.onerror = retry;
        try {
          // Resume even when a platform incorrectly reports paused=false.
          synth.resume?.();
          events.request?.(retry, !defaultRoute && alternatives.length > 0);
          synth.speak(u);
        } catch {
          retry();
        }
      }
      next();
      return true;
    }
    /** Sets how fast speech is. Only 0.6 to 1.4 times normal speed is allowed. */
    function setRate(v) {
      if (!Number.isFinite(v) || v < 0.6 || v > 1.4) throw Error("Invalid speech rate");
      rate = v;
    }
    /** Remembers which voice the person chose, by its id. */
    function setVoice(id) {
      if (typeof id !== "string" || id.length > 512) throw Error("Invalid voice selection");
      voiceId = id;
    }
    /** Allows or forbids the device's default voice for authored narration, and stops what is being said now. */
    function setSystemVoice(on) {
      allowSystem = on === true;
      stop();
    }
    return { speak, stop, setRate, setVoice, setSystemVoice, isActive: () => active };
  }
  const api = {
    clean,
    chunks,
    localVoice,
    controller,
    systemVoice,
    profile,
    voiceList,
    chooseVoice,
    voiceStatus,
    controlText,
    uniqueLines
  };
  if (typeof module !== "undefined") {
    module.exports = api;
    return;
  }
  const status = document.getElementById("audio-status"),
    quickStatus = document.getElementById("audio-quick-status"),
    /** Shows a message about speech in Settings and in the quick audio bar. */
    notify = t => {
      status.textContent = t;
      quickStatus.textContent = t;
    };
  let watchdog = null,
    lateLine = false; // a recorded line was asked for and hasn't started
  /** Stops the timer that waits for speech to start, if one is running. */
  function clearWatch() {
    if (watchdog !== null) {
      clearTimeout(watchdog);
      watchdog = null;
    }
  }
  const ctl = controller(window.speechSynthesis, window.SpeechSynthesisUtterance, notify, {
    /** Speech was asked for: wait a few seconds for it to start, then retry (sooner when another local voice can be tried). */
    request(retry, anotherLocalVoice) {
      clearWatch();
      globalThis.characterSpeechState?.(null);
      watchdog = setTimeout(retry, anotherLocalVoice ? 3000 : 4500);
    },
    /** Speech started: stop waiting, and make the speaking character's mouth move. */
    start(settings, voice) {
      clearWatch();
      // Some phone voices never send word boundaries.
      globalThis.soundFx?.duck?.(true);
      rememberRecoveredVoice(voice);
      globalThis.characterSpeechState?.(settings.authored === true ? settings.character : null);
    },
    /** Speech finished normally: stop waiting and close the character's mouth. */
    complete() {
      clearWatch();
      globalThis.characterSpeechState?.(null);
    },
    /** Speech was stopped: stop waiting and close the character's mouth. */
    stop() {
      clearWatch();
      globalThis.characterSpeechState?.(null);
    },
    /** Speech could not start: play the line's recording instead, when there is one. */
    fallback(text, settings) {
      if (!settings.skipRecordingFallback && dialogueBank.lookup(clean(text), settings)) playDialogueRecording(clean(text), settings);
    }
  });
  // Authored narration always permits the device system voice; private text remains local-only.
  ctl.setSystemVoice(true);
  const recorded = recordedVoiceKit.player(src => new Audio(src), notify);
  const bank = dialogueBank.player(src => new Audio(src), {
    /** A recorded line is loading. */
    loading() {
      lateLine = true;
      notify("Loading voice…");
    },
    /** A recorded line started: lower the background sounds and move the character's mouth. */
    start(name) {
      lateLine = false;
      globalThis.soundFx?.duck?.(true);
      globalThis.characterSpeechState?.(name);
      notify("Recorded character voice playing.");
    },
    /** A recorded line was stopped: bring the background sounds back up. */
    stop() {
      globalThis.soundFx?.duck?.(false);
      globalThis.characterSpeechState?.(null);
    },
    /** A recorded line finished: bring the background sounds back up. */
    complete() {
      globalThis.soundFx?.duck?.(false);
      globalThis.characterSpeechState?.(null);
      notify("");
    },
    /**
     * A recorded line failed: bring the sounds back up and say what went wrong. One that stopped partway isn't started again by
     * itself. Replay audio then says the whole line in the device's voice (853).
     */
    error(message, text, settings, begun) {
      globalThis.soundFx?.duck?.(false);
      lateLine = false;
      if (begun) {
        last = { text, settings: { ...settings, systemDefault: true } };
        return notify("The recording stopped partway. The words are on the screen. Replay audio says them in your device’s voice.");
      }
      notify(message);
      if (settings?.authored === true && text) ctl.speak(text, { ...settings, systemDefault: true, skipRecordingFallback: true });
    }
  });
  const preferRecordings = document.getElementById("audio-recordings");
  /** Whether the platform currently reports an eligible local English speech voice. */
  function hasLocalSpeech() {
    try {
      return !!window.SpeechSynthesisUtterance && voiceList(window.speechSynthesis?.getVoices() || []).length > 0;
    } catch {
      return false;
    }
  }
  /** Play a matched authored recording and cancel all other audio routes first. */
  function playDialogueRecording(text, settings) {
    ctl.stop();
    recorded.stop();
    return bank.play(text, settings, (Number(document.getElementById("audio-rate").value) || 1) * (settings.pace || 1));
  }
  /** Prefer recorded lines only when selected or when no local synthesis is available. */
  function shouldRecord(text, settings) {
    return (
      settings.systemDefault !== true &&
      !!dialogueBank.lookup(text, settings) &&
      (settings.recorded === true || preferRecordings.checked || !hasLocalSpeech())
    );
  }
  /** Another voice was picked: what plays now stops, and a line that was still loading can't start later in the old voice (854). */
  function dropLine() {
    const late = lateLine || globalThis.storyVoice?.waiting?.();
    lateLine = false;
    bank.stop();
    globalThis.storyVoice?.stop();
    ctl.stop();
    return late ? " The line that was loading won’t play. Ask for it again to hear it in this voice." : "";
  }
  /** Switching between recorded voices and the device voice stops anything playing now. */
  preferRecordings.addEventListener("change", () => {
    const dropped = dropLine();
    notify((preferRecordings.checked ? "Bundled character voices preferred." : "Local synthesis preferred when available.") + dropped);
  });
  /** Test recorded voice: plays a known recording, to tell a sound problem from a speech problem. */
  document.getElementById("audio-recorded").addEventListener("click", () => {
    bank.stop();
    ctl.stop();
    recorded.play();
  });
  /** Test the device's own voice. */
  document.getElementById("audio-system-test").addEventListener("click", () => {
    readAuthored("PracticeWorld system voice test.", { systemDefault: true });
  });
  const toolbar = document.getElementById("audio-tools"),
    toggle = document.getElementById("audio-listen"),
    auto = document.getElementById("audio-auto"),
    focusAudio = document.getElementById("audio-focus"),
    scanAudio = document.getElementById("audio-scan"),
    voiceSelect = document.getElementById("audio-voice");
  const VOICE_KEY = "practiceworld.speech-voice.v1";
  const validVoiceId = id => typeof id === "string" && id.length > 0 && id.length <= 512;
  let rememberedVoice = "";
  try {
    const saved = localStorage.getItem(VOICE_KEY);
    if (validVoiceId(saved)) rememberedVoice = saved;
  } catch {}
  /** Keep a device-specific preference even when the voice inventory is temporarily empty. */
  function rememberVoice(id) {
    rememberedVoice = validVoiceId(id) ? id : "";
    try {
      if (rememberedVoice) localStorage.setItem(VOICE_KEY, rememberedVoice);
      else localStorage.removeItem(VOICE_KEY);
    } catch {}
  }
  /** If a listed local voice failed and another starts, make the recovered choice visible and reusable. */
  function rememberRecoveredVoice(voice) {
    const id = voice?.voiceURI;
    if (!validVoiceId(id) || voice.localService !== true || !/^en(?:[-_]|$)/i.test(voice.lang)) return;
    if (![...voiceSelect.options].some(o => o.value === id)) refreshVoices();
    if (voiceSelect.value !== id && [...voiceSelect.options].some(o => o.value === id)) {
      voiceSelect.value = id;
      ctl.setVoice(id);
      rememberVoice(id);
    }
  }
  let listening = false,
    last = null,
    lastAutomatic = "",
    scanTarget = null;
  const selector = "button,a,label,input,textarea,select,h1,h2,h3,h4,h5,h6,p,li,small,strong,footer,[role=status],[aria-label]";
  /** Whether a node can be seen: not hidden, not inside a closed details, and not styled away. */
  function visible(n) {
    if (!n || n.closest("[hidden],[aria-hidden=true],script,style,template")) return false;
    // Walk up from the node to the top of the page; a closed details or a hidden or invisible parent hides it.
    for (let p = n; p instanceof Element; p = p.parentElement) {
      if (p.parentElement?.matches("details:not([open])") && !p.matches("summary")) return false;
      const s = getComputedStyle(p);
      if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse") return false;
    }
    return true;
  }
  /** The visible text inside a node, joined into one line. */
  function plain(n, isVisible = visible) {
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    let t,
      parts = [];
    // Collect the text of every visible piece of text inside the node.
    while ((t = w.nextNode())) {
      if (isVisible(t.parentElement)) parts.push(t.nodeValue);
    }
    return clean(parts.join(" "));
  }
  /** What read-aloud says for a node: a control's label and state, or the visible text. */
  function accessibleText(node, isVisible = visible, activating = false) {
    if (!isVisible(node)) return "";
    const input = node.matches("input,textarea,select"),
      button = node.matches("button,a");
    if (input || button) {
      const label = input ? [...(node.labels || [])].map(n => plain(n, isVisible)).join(" ") : plain(node, isVisible);
      const pressed = node.getAttribute("aria-pressed"),
        checked = node.matches("input[type=checkbox],input[type=radio]") ? node.checked : undefined;
      return controlText(node.getAttribute("aria-label") || label || node.title || "Input", {
        disabled: node.disabled || node.getAttribute("aria-disabled") === "true",
        pressed: !activating && pressed === "true",
        checked,
        selected: node.matches("select") ? node.selectedOptions[0]?.textContent : undefined
      });
    }
    return clean(node.getAttribute("aria-label") || plain(node, isVisible));
  }
  /** The control a click or key belongs to: the nearest button, link or field, or another readable element. */
  function targetFor(node) {
    if (!(node instanceof Element)) return null;
    return node.closest("button,a,input,textarea,select") || node.closest(selector);
  }
  /** Says text aloud, stopping recordings and narration first. A recorded line is played when there is one. */
  function say(value, settings = {}, remember = true) {
    recorded.stop();
    bank.stop();
    globalThis.storyVoice?.stop();
    const t = clean(value);
    if (!t) return false;
    notify("");
    if (remember) last = { text: t, settings };
    if (shouldRecord(t, settings)) return playDialogueRecording(t, settings);
    return ctl.speak(t, settings);
  }
  /** Every line Read screen says, in page order: the visible text and each control's name, without repeats. */
  function screenLines() {
    // Reuse ancestor visibility within this traversal, including hidden/ARIA-hidden exclusions.
    const readVisible = practiceUI.visibilitySnapshot(
      n => n.parentElement,
      /** Leaves out text in hidden parts and in closed details. */
      n => {
        if (
          n.matches("[hidden],[aria-hidden=true],script,style,template") ||
          (n.parentElement?.matches("details:not([open])") && !n.matches("summary"))
        )
          return false;
        const s = getComputedStyle(n);
        return s.display !== "none" && s.visibility !== "hidden" && s.visibility !== "collapse";
      }
    );
    const result = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      /** Skip hidden elements and everything inside them. */
      acceptNode(n) {
        if (n.nodeType === Node.ELEMENT_NODE && !readVisible(n)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    // Visit each node in order: a control adds its name, and text outside controls adds its words.
    while ((n = walk.nextNode())) {
      if (n.nodeType === Node.ELEMENT_NODE && n.matches("button,a,input,textarea,select,summary")) {
        result.push(accessibleText(n, readVisible));
        continue;
      }
      if (
        n.nodeType === Node.TEXT_NODE &&
        readVisible(n.parentElement) &&
        !n.parentElement.closest("button,a,input,textarea,select,option,summary")
      ) {
        const t = clean(n.nodeValue);
        if (t) result.push(t);
      }
    }
    return uniqueLines(result);
  }
  /** Read screen: says every visible line on the screen. */
  function readScreen() {
    say(screenLines().join(". "));
  }
  /** Reads aloud what the person has typed in the text boxes on the screen. */
  function readDraft() {
    const input = [...document.querySelectorAll("#screen textarea")]
      .filter(visible)
      .map(n => clean(n.value))
      .filter(Boolean);
    const board = document.querySelector("#screen .message");
    const composed = board && clean(board.textContent) !== "Your message is empty." ? clean(board.textContent) : "";
    say([composed, ...input].filter(Boolean).join(". ") || "Your draft is empty.");
  }
  /** What the screen says now: its title, description, who is speaking and their line, or the pictures to choose. */
  function dialogue() {
    const h = document.getElementById("screen-title"),
      reply = document.querySelector("#screen .skill-helper-reply") || document.querySelector("#screen .reply"),
      speaker =
        document.querySelector("#screen .skill-dialog h3") ||
        document.querySelector("#screen .life-dialog h3") ||
        document.querySelector("#screen .learner-speech h3"),
      description = document.querySelector("#screen .panel > p"),
      // On a page of the main menu, the pictures are what there is to say. "See more" is said until someone opens it.
      choices = [...document.querySelectorAll("#screen .page-tiles .launch-label strong, #screen .page-more:not([open])>summary")]
        .filter(visible)
        .map(n => n.textContent)
        .join(". ");
    return {
      text: [h?.textContent, description?.textContent, speaker?.textContent, reply?.textContent, choices && "You can choose: " + choices]
        .filter(Boolean)
        .filter((t, i, a) => a.indexOf(t) === i)
        // A full stop between parts, but not a second one where a part already ends.
        .reduce((all, t) => (all ? all + (/[.!?…:]\s*$/.test(all) ? " " : ". ") : "") + t, ""),
      character: speaker?.parentElement.dataset.character || speaker?.textContent.split(" · ")[0],
      tone: speaker?.parentElement.dataset.speechTone,
      line: reply?.textContent
    };
  }
  /** Says our own written text (not anything the person typed), which may use recordings and any voice. */
  function readAuthored(value, settings = {}) {
    return say(value, { ...settings, authored: true });
  }
  /** Reads the dialogue on screen now, with the speaking character's voice and tone. */
  function readDialogue() {
    const d = dialogue(),
      settings = { authored: true, character: d.character, tone: d.tone };
    readAuthored(shouldRecord(clean(d.line), settings) ? d.line : d.text, settings);
  }
  /** Reads the screen's words once when automatic reading is on, unless the screen is paused. */
  function readFocus() {
    const h = document.getElementById("screen-title");
    if (auto.checked && h && !/paused/i.test(h.textContent)) {
      const d = dialogue();
      lastAutomatic = clean(d.text);
      const settings = { authored: true, character: d.character, tone: d.tone };
      readAuthored(shouldRecord(clean(d.line), settings) ? d.line : d.text, settings);
    }
  }
  /** Reads a status message aloud, unless it is the same one that was just read automatically. */
  function readStatus(t) {
    const value = clean(t);
    if (!value) return;
    if ((auto.checked || focusAudio.checked || scanAudio.checked) && !lastAutomatic.includes(value)) say(value);
  }
  /** Stops every kind of voice: device speech, recordings and story narration. */
  function stop() {
    bank.stop();
    recorded.stop();
    globalThis.storyVoice?.stop();
    ctl.stop();
    last = null;
    lastAutomatic = "";
    scanTarget?.classList.remove("audio-scan-target");
    scanTarget = null;
  }
  /** Fills the voice menu with the voices on this device, keeps the remembered one chosen, and says what is available. */
  function refreshVoices() {
    let voices = [];
    try {
      voices = voiceList(window.speechSynthesis?.getVoices() || []);
    } catch {}
    const named = voices.filter(v => validVoiceId(v.voiceURI));
    const selected = chooseVoice(named, rememberedVoice || voiceSelect.value);
    voiceSelect.replaceChildren(new Option("Automatic local voice", ""));
    // Add each named local voice to the voice menu.
    for (const v of named) voiceSelect.add(new Option(v.name || v.lang, v.voiceURI));
    // Android can report voices only after a gesture or after the first voiceschanged event.
    // When a named local voice appears, select it explicitly rather than leaving the automatic placeholder.
    voiceSelect.value = selected?.voiceURI || "";
    ctl.setVoice(voiceSelect.value);
    document.getElementById("audio-availability").textContent = voices.length
      ? voiceStatus(voices) + " If one is silent, choose another. Your selection is remembered on this device."
      : "Game narration uses the system voice. Private messages still need a local English voice.";
    return voices;
  }
  /** The controls that switch scanning moves through: the menu and the screen first, then the rest. */
  function scanControls() {
    const primary = [
      ...document.querySelectorAll(
        "nav button:not([data-secondary-scan]),#screen button:not([data-secondary-scan]),#screen input,#screen textarea,#screen select,#screen summary"
      )
    ];
    const secondary = [
      ...document.querySelectorAll(
        "nav button[data-secondary-scan],.screen-tools button,#screen button[data-secondary-scan],#shared-aac button,#shared-aac input,#play-preferences button,#play-preferences input"
      )
    ];
    return [...primary, ...secondary].filter(n => visible(n) && !n.disabled && n.tabIndex !== -1);
  }
  /** Moves the scan highlight to the next control, starting again after the last. */
  function nextControl() {
    const list = scanControls(),
      i = list.indexOf(scanTarget);
    scanTarget?.classList.remove("audio-scan-target");
    scanTarget = list.length ? list[(i + 1) % list.length] : null;
    if (scanTarget) {
      scanTarget.classList.add("audio-scan-target");
      say(accessibleText(scanTarget));
    } else say("No available control.");
  }
  /** Uses the highlighted control: a text box or menu gets focus and is read, anything else is pressed. */
  function activateControl() {
    if (scanTarget && scanControls().includes(scanTarget)) {
      if (scanTarget.matches("textarea,input:not([type=checkbox]):not([type=radio]),select")) {
        scanTarget.focus();
        say(accessibleText(scanTarget));
      } else {
        const prior = listening;
        listening = false;
        try {
          scanTarget.click();
        } finally {
          listening = prior;
        }
      }
    } else say("Choose the next control first.");
  }
  /** Listen to text: while on, tapping a control reads its name instead of pressing it. */
  toggle.addEventListener("click", () => {
    listening = !listening;
    toggle.setAttribute("aria-pressed", String(listening));
    toggle.textContent = listening ? "🔊 Listen mode on" : "🔊 Listen to text";
    if (listening) say("Listen mode. Select text or a control to hear it without activating it. Turn listen mode off to play.");
    else stop();
  });
  document.getElementById("audio-screen").addEventListener("click", readScreen);
  const pictureView = document.getElementById("picture-view");
  /** Picture view: shows pictures with less text. Turning it off also leaves game view. */
  pictureView.addEventListener("click", () => {
    const on = document.body.classList.toggle("picture-view");
    if (!on) document.body.classList.remove("game-view");
    pictureView.setAttribute("aria-pressed", String(on));
    say(
      on
        ? "Picture view. Extra instructions are still available with Read screen. Select Picture view again to show all text."
        : "Full text view."
    );
  });
  /** Opens the audio settings window with the voice list up to date. */
  document.getElementById("audio-settings").addEventListener("click", () => {
    refreshVoices();
    toolbar.showModal();
    document.getElementById("audio-listen").focus();
    readAuthored("Audio settings. Choose listen mode, voice, speed, or spoken scanning.");
  });
  document.getElementById("audio-tools-close").addEventListener("click", () => toolbar.close());

  toolbar.addEventListener("close", () => restoreDialogFocus(toolbar, document.getElementById("audio-settings")));
  document.getElementById("audio-draft").addEventListener("click", readDraft);
  document.getElementById("audio-dialogue").addEventListener("click", readDialogue);
  /** Read again: repeats the last thing said, or reads the dialogue if nothing was said yet. */
  document.getElementById("audio-replay").addEventListener("click", () => {
    if (last) say(last.text, last.settings);
    else readDialogue();
  });
  // Listen, at the top of every page: reads each page and each button out loud until it is pressed again.
  const listen = document.getElementById("audio-start"),
    /** The button says what it will do next: Listen, or Stop. */
    showListen = () => {
      const on = auto.checked || focusAudio.checked,
        icon = listen.querySelector("svg");
      listen.classList.toggle("is-on", on);
      listen.replaceChildren(...(icon ? [menuIcon(on ? "no" : "sound")] : []), on ? "Stop" : "Listen");
      if (on) listen.setAttribute("aria-label", "Stop listening");
      else listen.removeAttribute("aria-label");
    };
  /** A modal covers the top Listen button. Stop voice inside it should give the same quiet on return. */
  function stopListening() {
    auto.checked = false;
    focusAudio.checked = false;
    showListen();
    stop();
  }
  /** No sound until someone asks for it (841): Listen is off, and taps and chimes wait. Listen brings them back. */
  function silence() {
    stopListening();
    globalThis.soundFx?.hush?.(true);
  }
  /**
   * Keep one authored trip prompt in memory, including any correction. Never read the player’s fields or the page behind it.
   * A close event may arrive after a story has opened. Only cancel this trip’s own voice.
   */
  function tripVoice(dialog, prompt = "") {
    const owner = Symbol("trip");
    let changed = () => {},
      pace = 1;
    /** Whether this prompt is being read now, and whether Listen will read the next one too. */
    const now = () => ({
      speaking: ctl.isActive() && last?.settings.trip === owner,
      listening: auto.checked || focusAudio.checked
    });
    const ended = () => changed(now());
    /** Stops speech only if it is this trip's own prompt that is being read. */
    function cancel() {
      if (last?.settings.trip === owner) stop();
    }
    /** Reads the trip's prompt aloud, or one part of it, unless the window is closed, hidden or paused. */
    function hear(words = prompt) {
      if (dialog.open && words && !document.hidden && !globalThis.isPracticePaused?.())
        readAuthored(words, { trip: owner, ...(pace < 1 && { pace }) });
      ended();
    }
    /** Takes the new prompt for the trip and reads it when Listen is on. */
    function update(words) {
      prompt = clean(words);
      if (auto.checked) hear();
      else cancel();
    }
    /** When the page is hidden, stop reading this trip's prompt. */
    function hide() {
      if (document.hidden) cancel();
    }
    document.addEventListener("visibilitychange", hide);
    addEventListener("practice-speech-end", ended);
    dialog.addEventListener(
      "close",
      /** When the trip window closes, stop listening for page events and stop its voice. */
      () => {
        document.removeEventListener("visibilitychange", hide);
        removeEventListener("practice-speech-end", ended);
        cancel();
      },
      { once: true }
    );
    /** Calls back now and whenever the voice starts or ends. */
    function watch(tell) {
      changed = tell;
      ended();
    }
    /** Reads this trip more slowly, or as usual. It is forgotten with the window. */
    const setPace = value => {
      pace = value;
    };
    return { hear, update, stop: stopListening, watch, setPace, cancel };
  }
  /** The trip's Listen button: turns automatic reading on and reads now, or turns it off. */
  listen.addEventListener("click", () => {
    if (auto.checked || focusAudio.checked) return stopListening();
    auto.checked = true;
    focusAudio.checked = true;
    globalThis.soundFx?.hush?.(false);
    showListen();
    refreshVoices();
    readAuthored(
      "Listening is on. " +
        dialogue().text.replace(/[.\s]+$/, "") +
        ". Move to a button to hear its name. Press Stop, at the top, when you want quiet. You can take a break whenever you want."
    );
  });
  auto.addEventListener("change", showListen);
  focusAudio.addEventListener("change", showListen);
  // The sound tools stay folded until someone opens them, and then they stay open for the next visit, too.
  const soundTools = document.getElementById("sound-tools"),
    openTools = practiceSettings.flag("practiceworld.sound-tools.v1", false);
  soundTools.open = openTools.get();
  soundTools.addEventListener("toggle", () => openTools.set(soundTools.open));
  /** Check audio: lists the voices and says a test sentence, or explains that no voice was found. */
  document.getElementById("audio-check").addEventListener("click", () => {
    const voices = refreshVoices();
    if (voices.length) say("Audio is available. If you can hear this, your local speech voice is working.");
    else notify(voiceStatus(voices) + " Game narration can use the system voice.");
  });
  /** Audio help: says what each audio control does. */
  document
    .getElementById("audio-help")
    .addEventListener("click", () =>
      say(
        "Audio controls. Read screen reads visible text. Listen to text lets you select a control to hear it without activating it. Turn listen mode off to play. Read my draft speaks your current message. Read focused controls speaks each control as you move to it. Automatic narration reads the current dialogue or instructions. Stop audio stops speech. Choose a speech speed. Replay repeats the last spoken message on this screen. Next control and activate control are manual scanning options."
      )
    );
  /** Stop: stops every recording, narration and speech. */
  document.getElementById("audio-stop").addEventListener("click", () => {
    bank.stop();
    recorded.stop();
    globalThis.storyVoice?.stop();
    ctl.stop();
    globalThis.skillSound?.stop();
    globalThis.soundFx?.stopAmbient();
    notify("");
  });
  /** Changes the speech speed and remembers it on this device. */
  document.getElementById("audio-rate").addEventListener("change", e => {
    ctl.setRate(Number(e.target.value));
    try {
      localStorage.setItem("practiceworld.speech-rate", e.target.value);
    } catch {}
  });
  try {
    const savedRate = localStorage.getItem("practiceworld.speech-rate"),
      rateBox = document.getElementById("audio-rate");
    if (savedRate && [...rateBox.options].some(o => o.value === savedRate)) {
      rateBox.value = savedRate;
      ctl.setRate(Number(savedRate));
    }
  } catch {}
  /** Choosing another voice stops speech, uses the new voice and remembers it. */
  voiceSelect.addEventListener("change", () => {
    const dropped = dropLine();
    ctl.setVoice(voiceSelect.value);
    rememberVoice(voiceSelect.value);
    say("Voice selected.", {}, false);
    if (dropped) notify(dropped.trim());
  });
  /** Some Android voices appear late without telling the page, so look again a few times over eight seconds. */
  window.speechSynthesis?.addEventListener?.("voiceschanged", refreshVoices);
  if (!refreshVoices().length) {
    // A few Android engines populate the inventory late without firing voiceschanged reliably.
    for (const delay of [500, 1500, 4000, 8000]) {
      /** Wait this long, then fill the voice menu if it is still empty. */
      setTimeout(() => {
        if (voiceSelect.options.length === 1) refreshVoices();
      }, delay);
    }
  }
  /** Turning automatic reading on reads the screen now; turning it off stops speech. */
  auto.addEventListener("change", () => {
    if (auto.checked) readFocus();
    else stop();
  });
  document.getElementById("audio-next-control").addEventListener("click", nextControl);
  document.getElementById("audio-activate-control").addEventListener("click", activateControl);
  /** In Listen to text, a click on a control reads it instead of pressing it. The audio tools themselves still work. */
  document.addEventListener(
    "click",
    e => {
      if (
        !listening ||
        toolbar.contains(e.target) ||
        e.target.closest("#audio-quick") ||
        e.target.closest("#audio-start,[data-explicit-audio]")
      )
        return;
      const n = targetFor(e.target);
      if (!n) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      say(accessibleText(n));
    },
    true
  );
  /** When focus moves to a control and Listen to text or Read on focus is on, say the control's name. */
  document.addEventListener("focusin", e => {
    if (
      (!listening && !focusAudio.checked) ||
      toolbar.contains(e.target) ||
      e.target.closest("#audio-quick") ||
      e.target.closest("#audio-start")
    )
      return;
    const n = targetFor(e.target);
    // A pointer can focus an already selected toggle just before switching it off.
    if (n && n.matches("button,a,input,textarea,select")) say(accessibleText(n, visible, !listening && n.matches("button:active")));
  });
  /** In Listen to text, Enter or Space on a control reads it instead of pressing it. */
  document.addEventListener(
    "keydown",
    e => {
      if (
        !listening ||
        toolbar.contains(e.target) ||
        e.target.closest("#audio-quick") ||
        e.target.closest("#audio-start,[data-explicit-audio]") ||
        !["Enter", " "].includes(e.key)
      )
        return;
      const n = targetFor(e.target);
      if (n && n.matches("button,a,input,textarea,select")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        say(accessibleText(n));
      }
    },
    true
  );
  /** Explicit recording request, available only for a matched authored line. */
  function readRecording(value, settings = {}) {
    return say(value, { ...settings, authored: true, recorded: true });
  }
  // Hear an answer before it is picked (849). The file that does it loads only for someone who wants that.
  const hearFirst = practiceSettings.flag("practiceworld.hear-first.v1", false),
    wantHearFirst = () => hearFirst.get() && practiceLoader.loadGroup("hearFirst").catch(() => {});
  practiceSettings.register({
    id: "hear-first",
    group: "Reading and touch",
    label: "Hear an answer first, then press it again to pick it",
    type: "toggle",
    get: hearFirst.get,
    /** Turning it on loads what it needs. */
    set: on => {
      hearFirst.set(on);
      wantHearFirst();
    }
  });
  addEventListener("load", wantHearFirst, { once: true });
  globalThis.practiceAudio = {
    hearFirst,
    wantHearFirst,
    silence,
    listening: () => auto.checked || focusAudio.checked,
    nameOf: accessibleText,
    voiceList,
    showListen,
    tripVoice,
    stop,
    readFocus,
    readText: say,
    readAuthored,
    readRecording,
    readStatus,
    screenLines
  };
})();
