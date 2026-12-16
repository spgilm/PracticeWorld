/**
 * audio.js — Shared speech routing, private-draft protection, visibility-aware spoken scans, cancellation generations and optional narration.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{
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
const api={clean,chunks,localVoice,controller,systemVoice,profile,voiceList,chooseVoice,voiceStatus,controlText,uniqueLines};if(typeof module!=="undefined"){module.exports=api;return;}
const status=document.getElementById("audio-status"),quickStatus=document.getElementById("audio-quick-status"),notify=t=>{status.textContent=t;quickStatus.textContent=t;};
let watchdog=null;
function clearWatch(){if(watchdog!==null){clearTimeout(watchdog);watchdog=null;}}
const ctl=controller(window.speechSynthesis,window.SpeechSynthesisUtterance,notify,{request(retry){clearWatch();globalThis.characterSpeechState?.(null);watchdog=setTimeout(retry,4500);},start(settings){clearWatch();globalThis.characterSpeechState?.(settings.authored===true?settings.character:null);},complete(){clearWatch();globalThis.characterSpeechState?.(null);},stop(){clearWatch();globalThis.characterSpeechState?.(null);},fallback(text,settings){if(dialogueBank.lookup(clean(text),settings))playDialogueRecording(clean(text),settings);}});
// Authored narration always permits the device system voice; private text remains local-only.
ctl.setSystemVoice(true);
const recorded=recordedVoiceKit.player(src=>new Audio(src),notify);
const bank=dialogueBank.player(src=>new Audio(src),{start(name){globalThis.characterSpeechState?.(name);notify("Recorded character voice playing.");},stop(){globalThis.characterSpeechState?.(null);},complete(){globalThis.characterSpeechState?.(null);notify("");},error:notify});
const preferRecordings=document.getElementById("audio-recordings");
/** Whether the platform currently reports an eligible local English speech voice. */
function hasLocalSpeech(){try{return !!window.SpeechSynthesisUtterance&&voiceList(window.speechSynthesis?.getVoices()||[]).length>0;}catch{return false;}}
/** Play a matched authored recording and cancel all other audio routes first. */
function playDialogueRecording(text,settings){ctl.stop();recorded.stop();return bank.play(text,settings,Number(document.getElementById("audio-rate").value)||1);}
/** Prefer recorded lines only when selected or when no local synthesis is available. */
function shouldRecord(text,settings){return settings.systemDefault!==true&&!!dialogueBank.lookup(text,settings)&&(settings.recorded===true||preferRecordings.checked||!hasLocalSpeech());}
preferRecordings.addEventListener("change",()=>{bank.stop();ctl.stop();notify(preferRecordings.checked?"Bundled character voices preferred.":"Local synthesis preferred when available.");});
document.getElementById("audio-recorded").addEventListener("click",()=>{bank.stop();ctl.stop();recorded.play();});
document.getElementById("audio-system-test").addEventListener("click",()=>{readAuthored("PracticeWorld system voice test.",{systemDefault:true});});
const toolbar=document.getElementById("audio-tools"),toggle=document.getElementById("audio-listen"),auto=document.getElementById("audio-auto"),focusAudio=document.getElementById("audio-focus"),scanAudio=document.getElementById("audio-scan"),voiceSelect=document.getElementById("audio-voice");
let listening=false,last=null,lastAutomatic="",scanTarget=null;
const selector="button,a,label,input,textarea,select,h1,h2,h3,h4,h5,h6,p,li,small,strong,footer,[role=status],[aria-label]";
// Both isolated reads and traversal snapshots use the same visibility policy.
const audioHiddenSelector="[hidden],[aria-hidden=true],script,style,template";
/** Check one ancestor's own accessibility and visual exclusions. */
function audioElementAllowed(n){
 if(n.matches(audioHiddenSelector)||(n.parentElement?.matches("details:not([open])")&&!n.matches("summary")))return false;
 const s=getComputedStyle(n);
 return s.display!=="none"&&s.visibility!=="hidden"&&s.visibility!=="collapse";
}
/** Check live visibility for a single target; never cache across renders. */
function visible(n){
 if(!n||n.closest(audioHiddenSelector))return false;
 for(let p=n;p instanceof Element;p=p.parentElement)if(!audioElementAllowed(p))return false;
 return true;
}
/** Extract visible text only; do not include private editable field values. */
function plain(n,isVisible=visible){const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t,parts=[];while(t=w.nextNode()){if(isVisible(t.parentElement))parts.push(t.nodeValue);}return clean(parts.join(" "));}
/** Project native control labels and state into spoken text. */
function accessibleText(node,isVisible=visible){
 if(!isVisible(node))return "";
 const input=node.matches("input,textarea,select"),button=node.matches("button,a");
 if(input||button){
 const label=input?[...node.labels||[]].map(n=>plain(n,isVisible)).join(" "):plain(node,isVisible);
 const pressed=node.getAttribute("aria-pressed"),checked=node.matches("input[type=checkbox],input[type=radio]")?node.checked:undefined;
 return controlText(node.getAttribute("aria-label")||label||node.title||"Input",{disabled:node.disabled||node.getAttribute("aria-disabled")==="true",pressed:pressed===null?undefined:pressed==="true",checked,selected:node.matches("select")?node.selectedOptions[0]?.textContent:undefined});
 }
 return clean(node.getAttribute("aria-label")||plain(node,isVisible));
}
function targetFor(node){if(!(node instanceof Element))return null;return node.closest("button,a,input,textarea,select")||node.closest(selector);}
function say(value,settings={},remember=true){recorded.stop();bank.stop();const t=clean(value);if(!t)return false;notify("");if(remember)last={text:t,settings};if(shouldRecord(t,settings))return playDialogueRecording(t,settings);return ctl.speak(t,settings);}
/** Traverse the current screen and shell with one disposable visibility snapshot. */
function screenLines(){
 // Reuse ancestor visibility within this traversal, including hidden/ARIA-hidden exclusions.
 const readVisible=practiceUI.visibilitySnapshot(n=>n.parentElement,audioElementAllowed);
 const result=[];const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){if(n.nodeType===Node.ELEMENT_NODE&&!readVisible(n))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
 let n;while(n=walk.nextNode()){
 if(n.nodeType===Node.ELEMENT_NODE&&n.matches("button,a,input,textarea,select,summary")){result.push(accessibleText(n,readVisible));continue;}
 if(n.nodeType===Node.TEXT_NODE&&readVisible(n.parentElement)&&!n.parentElement.closest("button,a,input,textarea,select,option,summary")){const t=clean(n.nodeValue);if(t)result.push(t);}
 }
 return uniqueLines(result);
}
function readScreen(){say(screenLines().join(". "));}
/**
 * Collect visible editable draft text for an explicit local-only speech request.
 * Preserve the historical composition-first order and never mark this as authored.
 * @returns {string} Transient composed message or empty-draft feedback.
 */
function draftSpeechText(){
 const input=[];
 for(const node of document.querySelectorAll("#screen textarea")){
  if(!visible(node))continue;
  const text=clean(node.value);
  if(text)input.push(text);
 }
 const board=document.querySelector("#screen .message");
 const composed=board?clean(board.textContent):"";
 if(composed&&composed!=="Your message is empty.")input.unshift(composed);
 return input.join(". ")||"Your draft is empty.";
}
function readDraft(){say(draftSpeechText());}

/** Project the current authored conversation and speaker metadata for narration. */
function dialogue(){
 const h=document.getElementById("screen-title");
 const reply=document.querySelector("#screen .skill-helper-reply")||document.querySelector("#screen .reply");
 const speaker=document.querySelector("#screen .skill-dialog h3")||document.querySelector("#screen .life-dialog h3")||document.querySelector("#screen .learner-speech h3");
 const description=document.querySelector("#screen .panel > p");
 const parts=[h?.textContent,description?.textContent,speaker?.textContent,reply?.textContent];
 return {
  text:[...new Set(parts.filter(Boolean))].join(". "),
  character:speaker?.parentElement.dataset.character||speaker?.textContent.split(" · ")[0],
  tone:speaker?.parentElement.dataset.speechTone,
  line:reply?.textContent
 };
}
function readAuthored(value,settings={}){return say(value,{...settings,authored:true});}
/** Route the current authored dialogue, preferring an exact matched recording when configured. */
function narrateDialogue(d){
 const settings={authored:true,character:d.character,tone:d.tone};
 readAuthored(shouldRecord(clean(d.line),settings)?d.line:d.text,settings);
}
function readDialogue(){narrateDialogue(dialogue());}
/** Automatic focus narration respects the existing pause and replay policy. */
function readFocus(){
 const h=document.getElementById("screen-title");
 if(auto.checked&&h&&!/paused/i.test(h.textContent)){
  const d=dialogue();
  lastAutomatic=clean(d.text);
  narrateDialogue(d);
 }
}
function readStatus(t){const value=clean(t);if(!value)return;if((auto.checked||focusAudio.checked||scanAudio.checked)&&!lastAutomatic.includes(value))say(value);}
function stop(){bank.stop();recorded.stop();ctl.stop();last=null;lastAutomatic="";scanTarget?.classList.remove("audio-scan-target");scanTarget=null;}
/** Refresh local voice choices without enabling system speech for private input. */
function refreshVoices() {
  let voices = [];
  try {
    voices = voiceList(window.speechSynthesis?.getVoices() || []);
  } catch {
    // A device may not expose the speech service until the user interacts.
  }

  const selected = voiceSelect.value;
  voiceSelect.replaceChildren(new Option("Automatic local voice", ""));
  for (const voice of voices) {
    if (typeof voice.voiceURI === "string" && voice.voiceURI) {
      voiceSelect.add(new Option(voice.name || voice.lang, voice.voiceURI));
    }
  }

  if ([...voiceSelect.options].some(option => option.value === selected)) {
    voiceSelect.value = selected;
  } else {
    ctl.setVoice("");
  }
  document.getElementById("audio-availability").textContent = voices.length
    ? voiceStatus(voices)
    : "Game narration uses the system voice. Private messages still need a local English voice.";
  return voices;
}

/** Build a fresh scan order; secondary panels follow the main activity controls. */
function scanControls(){
  const primary = document.querySelectorAll("nav button:not([data-secondary-scan]),#screen button,#screen input,#screen textarea,#screen select,#screen summary");
  const secondary = document.querySelectorAll("nav button[data-secondary-scan],#shared-aac button,#shared-aac input,#play-preferences button,#play-preferences input");
  const scanVisible = practiceUI.visibilitySnapshot(n=>n.parentElement,audioElementAllowed);
  return [...primary,...secondary].filter(n=>scanVisible(n)&&!n.disabled&&n.tabIndex!==-1);
}

/** Advance the spoken scan without activating the selected control. */
function nextControl() {
  const list = scanControls();
  scanTarget?.classList.remove("audio-scan-target");
  scanTarget=practiceUI.nextControl(list,scanTarget);
  if (!scanTarget) {
    say("No available control.");
    return;
  }
  scanTarget.classList.add("audio-scan-target");
  say(accessibleText(scanTarget));
}

/** Activate a still-eligible target, leaving editable controls available for input. */
function activateControl() {
  if (!scanTarget || !scanControls().includes(scanTarget)) {
    say("Choose the next control first.");
    return;
  }
  if (scanTarget.matches("textarea,input:not([type=checkbox]):not([type=radio]),select")) {
    scanTarget.focus();
    say(accessibleText(scanTarget));
    return;
  }

  // Bypass listen-mode interception for this explicitly requested activation.
  const prior = listening;
  listening = false;
  try {
    scanTarget.click();
  } finally {
    listening = prior;
  }
}
toggle.addEventListener("click",()=>{listening=!listening;toggle.setAttribute("aria-pressed",String(listening));toggle.textContent=listening?"🔊 Listen mode on":"🔊 Listen to text";if(listening)say("Listen mode. Select text or a control to hear it without activating it. Turn listen mode off to play.");else stop();});
document.getElementById("audio-screen").addEventListener("click",readScreen);
const pictureView=document.getElementById("picture-view");
pictureView.addEventListener("click",()=>{const on=document.body.classList.toggle("picture-view");if(!on)document.body.classList.remove("game-view");pictureView.setAttribute("aria-pressed",String(on));say(on?"Picture view. Extra instructions are still available with Read screen. Select Picture view again to show all text.":"Full text view.");});
document.getElementById("audio-settings").addEventListener("click",()=>{document.getElementById("audio-listen").focus();toolbar.scrollIntoView({block:"start"});readAuthored("Audio settings. Choose listen mode, voice, speed, or spoken scanning.");});
document.getElementById("audio-draft").addEventListener("click",readDraft);
document.getElementById("audio-dialogue").addEventListener("click",readDialogue);
document.getElementById("audio-replay").addEventListener("click",()=>{if(last)say(last.text,last.settings);else readDialogue();});
document.getElementById("audio-start").addEventListener("click",()=>{auto.checked=true;focusAudio.checked=true;refreshVoices();readAuthored("Welcome to PracticeWorld. You can hear instructions and dialogue. Move to a button to hear its name, then activate it to play. Choose the student town or staff residence. Read screen hears more information. Stop audio stops sound. You can take a break whenever you want.");});
document.getElementById("audio-check").addEventListener("click",()=>{const voices=refreshVoices();if(voices.length)say("Audio is available. If you can hear this, your local speech voice is working.");else notify(voiceStatus(voices)+" Game narration can use the system voice.");});
document.getElementById("audio-help").addEventListener("click",()=>say("Audio controls. Read screen reads visible text. Listen to text lets you select a control to hear it without activating it. Turn listen mode off to play. Read my draft speaks your current message. Read focused controls speaks each control as you move to it. Automatic narration reads the current dialogue or instructions. Stop audio stops speech. Choose a speech speed. Replay repeats the last spoken message on this screen. Next control and activate control are manual scanning options."));
document.getElementById("audio-stop").addEventListener("click",()=>{bank.stop();recorded.stop();ctl.stop();globalThis.skillSound?.stop();notify("");});
document.getElementById("audio-rate").addEventListener("change",e=>ctl.setRate(Number(e.target.value)));
voiceSelect.addEventListener("change",()=>{bank.stop();ctl.stop();ctl.setVoice(voiceSelect.value);say("Voice selected.");});
window.speechSynthesis?.addEventListener?.("voiceschanged",refreshVoices);refreshVoices();
auto.addEventListener("change",()=>{if(auto.checked)readFocus();else stop();});
document.getElementById("audio-next-control").addEventListener("click",nextControl);
document.getElementById("audio-activate-control").addEventListener("click",activateControl);
document.addEventListener("click",e=>{if(!listening||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start,[data-explicit-audio]"))return;const n=targetFor(e.target);if(!n)return;e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));},true);
document.addEventListener("focusin",e=>{if((!listening&&!focusAudio.checked)||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start"))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select"))say(accessibleText(n));});
document.addEventListener("keydown",e=>{if(!listening||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start,[data-explicit-audio]")||!["Enter"," "].includes(e.key))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select")){e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));}},true);
/** Explicit recording request, available only for a matched authored line. */
function readRecording(value,settings={}){return say(value,{...settings,authored:true,recorded:true});}
globalThis.practiceAudio={stop,readFocus,readText:say,readAuthored,readRecording,readStatus,screenLines};
})();