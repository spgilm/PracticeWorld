/** Voice selection, speech chunking and cancellation. No DOM or recording dependencies. */
const speechEngine = (() => {
"use strict";
// Speech controller and browser accessibility: private drafts require a local voice.
/** Normalize text for speech without storing the supplied value. */
function clean(s) {
  return String(s??"").replace(/\s+/g," ").trim();
}

/**
 * Split normalized speech into bounded chunks, including unbroken long words.
 * @param {string} value Transient speech text.
 * @param {number} limit Maximum characters per chunk (20–500).
 * @returns {string[]} Ordered nonempty utterance chunks.
 */
function chunks(value,limit=180) {
  if(!Number.isInteger(limit)||limit<20||limit>500)throw Error("Invalid speech chunk limit");
  const words=clean(value).split(" ").filter(Boolean),out=[];
  let part="";
  for(const word of words){
    if(word.length>limit){
      if(part){out.push(part);part="";}
      for(let i=0;i<word.length;i+=limit)out.push(word.slice(i,i+limit));
    }else if(part.length+word.length+(part?1:0)>limit){
      out.push(part);
      part=word;
    }else part+=(part?" ":"")+word;
  }
  if(part)out.push(part);
  return out;
}

/** Prefer the exact local voice locale, then its base language. */
function localVoice(voices,lang="en"){
  const requested=lang.toLowerCase();
  return voices.find(v=>v.localService&&v.lang.toLowerCase()===requested)
    ||voices.find(v=>v.localService&&v.lang.toLowerCase().split("-")[0]===requested.split("-")[0])||null;
}

const characters=Object.freeze({Jordan:.94,Sam:1.08,Alex:.88,Morgan:1.12,Casey:1.02,Riley:.98});
/** Resolve an authored character pitch; unknown identities use neutral pitch. */
function profile(name){return Object.hasOwn(characters,name)?characters[name]:1;}

/** Local English voices only. Private speech must never use the system fallback. */
function voiceList(voices){
  return Array.isArray(voices)?voices.filter(v=>v&&v.localService===true&&typeof v.lang==="string"&&/^en(?:-|$)/i.test(v.lang)):[];
}
function chooseVoice(voices,name=""){
  const available=voiceList(voices);
  return available.find(v=>name&&v.voiceURI===name)||localVoice(available,"en-US");
}
function voiceStatus(voices){
  const count=voiceList(voices).length;
  return count?count+" local English speech "+(count===1?"voice is":"voices are")+" available."
    :"No local English speech voice is available. Enable an offline English voice in your device settings.";
}

/** Describe a control's accessible state without reading editable input values. */
function controlText(label,{disabled=false,pressed,checked,selected}={}){
  const parts=[clean(label)];
  if(disabled)parts.push("Unavailable");
  if(typeof pressed==="boolean")parts.push(pressed?"Selected":"Not selected");
  if(typeof checked==="boolean")parts.push(checked?"On":"Off");
  if(selected)parts.push("Current selection: "+clean(selected));
  return parts.filter(Boolean).join(". ");
}

/** Suppress consecutive duplicate lines while preserving nonconsecutive repeats. */
function uniqueLines(lines){
  const out=[];
  for(const value of lines){
    const t=clean(value);
    if(t&&out.at(-1)!==t)out.push(t);
  }
  return out;
}

/** Select a platform English voice for explicitly permitted authored narration only. */
function systemVoice(voices){
  const available=Array.isArray(voices)?voices:[];
  const english=v=>v&&typeof v.lang==="string"&&/^en(?:-|$)/i.test(v.lang);
  return available.find(v=>english(v)&&v.default)||available.find(english)||null;
}

/**
 * Own one speech synthesis queue. A generation token invalidates callbacks from
 * canceled requests; a private request cannot fall back to a system voice.
 * @param {SpeechSynthesis} synth Device speech service.
 * @param {function} Utterance Utterance constructor.
 * @param {function} notify Reports device or playback failures.
 * @param {object} events Optional playback lifecycle callbacks.
 */
function controller(synth, Utterance, notify = () => {}, events = {}) {
  let generation = 0;
  let active = false;
  let rate = 1;
  let voiceId = "";
  let allowSystem = false;
  // Retain the current utterance until completion for platform implementations
  // that do not keep a strong reference to a queued utterance.
  let utterance = null;

  function stop() {
    generation++;
    active = false;
    utterance = null;
    try { synth?.cancel(); } catch {}
    events.stop?.();
  }

  /** Admit a bounded speech request, returning false when no permitted route exists. */
  function speak(text, settings = {}) {
    stop();
    const parts = chunks(text);
    if (!parts.length) return false;
    if (!synth || !Utterance) {
      notify("Read-aloud is unavailable on this device.");
      return false;
    }

    const permitted = allowSystem && settings.authored === true;
    let voice = null;
    let voices = [];
    try {
      voices = synth.getVoices();
      voice = chooseVoice(voices, voiceId);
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

    // Some devices fail when an explicit voice is assigned. Authored speech
    // may retry with the platform default; private speech must not.
    if (permitted && !voice && settings.systemDefault !== true) voice = systemVoice(voices);
    let defaultRoute = permitted && (settings.systemDefault === true || !voice);
    const owner = generation;
    let index = 0;
    active = true;

    function fail(message) {
      if (owner !== generation) return;
      generation++;
      active = false;
      utterance = null;
      events.stop?.();
      notify(message);
    }

    function next() {
      if (owner !== generation) return;
      if (index >= parts.length) {
        active = false;
        utterance = null;
        events.complete?.();
        return;
      }

      const request = new Utterance(parts[index]);
      utterance = request;
      if (!defaultRoute && voice) request.voice = voice;
      request.lang = defaultRoute ? "en-US" : voice?.lang || "en-US";
      request.rate = settings.authored === true && settings.tone === "clear"
        ? Math.max(.6, rate * .9) : rate;
      request.pitch = profile(settings.character);
      request.volume = 1;

      let settled = false;
      let started = false;

      function retry() {
        if (settled || owner !== generation) return;
        settled = true;
        if (permitted && !defaultRoute && !started) {
          defaultRoute = true;
          try { synth.cancel(); } catch {}
          next();
        } else {
          fail("Read-aloud stopped. Try Test recorded voice to distinguish speech synthesis from media output.");
          if (!started && index === 0 && settings.authored === true) {
            events.fallback?.(text, settings);
          }
        }
      }

      request.onstart = () => {
        if (owner === generation && !settled) {
          started = true;
          events.start?.(settings);
        }
      };
      request.onend = () => {
        if (settled || owner !== generation) return;
        settled = true;
        index++;
        next();
      };
      request.onerror = retry;

      try {
        // Resume even when a platform incorrectly reports paused=false.
        synth.resume?.();
        events.request?.(retry);
        synth.speak(request);
      } catch {
        retry();
      }
    }

    next();
    return true;
  }

  function setRate(value) {
    if (!Number.isFinite(value) || value < .6 || value > 1.4) throw Error("Invalid speech rate");
    rate = value;
  }

  function setVoice(id) {
    if (typeof id !== "string" || id.length > 512) throw Error("Invalid voice selection");
    voiceId = id;
  }

  function setSystemVoice(on) {
    allowSystem = on === true;
    stop();
  }

  return {speak, stop, setRate, setVoice, setSystemVoice, isActive: () => active};
}
return {clean, chunks, localVoice, controller, systemVoice, profile, voiceList,
  chooseVoice, voiceStatus, controlText, uniqueLines};
})();
if (typeof module !== "undefined") module.exports = speechEngine;
