/**
 * audio.js — Shared speech routing, private-draft protection, visibility-aware spoken scans, cancellation generations and optional narration.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{
"use strict";
// Speech controller and browser accessibility: private drafts require a local voice.
function clean(s){return String(s??"").replace(/\s+/g," ").trim();}
function chunks(value,limit=180){if(!Number.isInteger(limit)||limit<20||limit>500)throw Error("Invalid speech chunk limit");const words=clean(value).split(" ").filter(Boolean),out=[];let part="";for(const word of words){if(word.length>limit){if(part){out.push(part);part="";}for(let i=0;i<word.length;i+=limit)out.push(word.slice(i,i+limit));}else if(part.length+word.length+(part?1:0)>limit){out.push(part);part=word;}else part+=(part?" ":"")+word;}if(part)out.push(part);return out;}
function localVoice(voices,lang="en"){return voices.find(v=>v.localService&&v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.localService&&v.lang.toLowerCase().split("-")[0]===lang.toLowerCase().split("-")[0])||null;}
const characters=Object.freeze({Jordan:.94,Sam:1.08,Alex:.88,Morgan:1.12,Casey:1.02,Riley:.98});
function profile(name){return Object.hasOwn(characters,name)?characters[name]:1;}
function voiceList(voices){return Array.isArray(voices)?voices.filter(v=>v&&v.localService===true&&typeof v.lang==="string"&&/^en(?:-|$)/i.test(v.lang)):[];}
function chooseVoice(voices,name=""){const available=voiceList(voices);return available.find(v=>name&&v.voiceURI===name)||localVoice(available,"en-US");}
function voiceStatus(voices){const count=voiceList(voices).length;return count?count+" local English speech "+(count===1?"voice is":"voices are")+" available.":"No local English speech voice is available. Enable an offline English voice in your device settings.";}
function controlText(label,{disabled=false,pressed,checked,selected}={}){const parts=[clean(label)];if(disabled)parts.push("Unavailable");if(typeof pressed==="boolean")parts.push(pressed?"Selected":"Not selected");if(typeof checked==="boolean")parts.push(checked?"On":"Off");if(selected)parts.push("Current selection: "+clean(selected));return parts.filter(Boolean).join(". ");}
function uniqueLines(lines){const out=[];for(const value of lines){const t=clean(value);if(t&&out.at(-1)!==t)out.push(t);}return out;}
function systemVoice(voices){return (Array.isArray(voices)?voices:[]).find(v=>v&&typeof v.lang==="string"&&/^en(?:-|$)/i.test(v.lang)&&v.default)|| (Array.isArray(voices)?voices:[]).find(v=>v&&typeof v.lang==="string"&&/^en(?:-|$)/i.test(v.lang))||null;}
// Generation ownership prevents canceled speech callbacks from resuming playback.
function controller(synth,Utterance,notify=()=>{},events={}){
 let generation=0,active=false,rate=1,voiceId="",allowSystem=false,utterance=null;
 function stop(onlyOwned=false){const wasActive=active;generation++;active=false;utterance=null;if(!onlyOwned||wasActive){try{synth?.cancel();}catch{}}events.stop?.();}
 /**
  * Speak bounded chunks. Authored speech may use system default only after opt-in.
  * A failed explicit voice gets one system-default retry; private speech never does.
  * @param {string} text Transient message.
  * @param {object} settings Authored flag, character, tone and optional explicit system route.
  * @returns {boolean} Whether a playback request was admitted (not proof of audibility).
  */
 function speak(text, settings = {}) {
   const simple=allowSystem&&settings.authored===true&&settings.simplePhone===true;
   stop(simple);
   const parts = chunks(text);
   if (!parts.length) return false;
   if (!synth || !Utterance) { notify("Read-aloud is unavailable on this device."); if(settings.authored===true)events.fallback?.(text,settings); return false; }
   const permitted = allowSystem && settings.authored === true;
   let voice = null, voices = [];
   try { if(!simple){voices = synth.getVoices(); voice = chooseVoice(voices, voiceId);} }
   catch { if (!permitted) { notify("Unable to inspect local speech voices."); return false; } }
   if (!voice && !permitted) {
     notify("No local English speech voice is available. Install or enable an offline English voice in your device settings.");
     if(settings.authored===true)events.fallback?.(text,settings);
     return false;
   }
   // Omit voice entirely for the platform-default route; assigning a broken voice can prevent Android speech.
   if (permitted && !voice && !simple && settings.systemDefault !== true) voice = systemVoice(voices);
   let defaultRoute = permitted && (simple || settings.systemDefault === true || !voice);
   const owner = generation;
   let i = 0;
   active = true;
   function fail(message,cancelPending=false) {
     if (owner !== generation) return;
     generation++;
     active = false;
     utterance = null;
     if(cancelPending){try{synth.cancel();}catch{}}
     events.stop?.();
     notify(message);
   }
   function next() {
     if (owner !== generation) return;
     if (i >= parts.length) { active = false; utterance = null; events.complete?.(); return; }
     let u;
     try {u = new Utterance(parts[i]);} catch {fail("Read-aloud could not initialize. Try Test recorded voice or the phone speech test.");if(i===0&&settings.authored===true)events.fallback?.(text,settings);return;}
     utterance = u;
     // Match AccessFlow’s successful bare-utterance route for opted-in authored speech.
     if(!simple){
       if (!defaultRoute && voice) u.voice = voice;
       u.lang = defaultRoute ? "en-US" : voice?.lang || "en-US";
       u.rate = settings.authored === true && settings.tone === "clear" ? Math.max(.6, rate * .9) : rate;
       u.pitch = profile(settings.character);
       u.volume = 1;
     }else if(rate!==1)u.rate=rate;
     let settled = false;
     let started = false;
     function retry(timedOut=false) {
       if (settled || owner !== generation || (timedOut===true&&started)) return;
       settled = true;
       if (permitted && !defaultRoute && !started) {
         defaultRoute = true;
         try { synth.cancel(); } catch {}
         next();
       } else {
         fail("Read-aloud stopped. Try Test recorded voice to distinguish speech synthesis from media output.",timedOut===true);
         if(!started&&i===0&&settings.authored===true)events.fallback?.(text,settings);
       }
     }
     u.onstart = () => {
       if (owner === generation && !settled) { started = true; events.start?.(settings); }
     };
     u.onend = () => {
       if (settled || owner !== generation) return;
       settled = true; i++; next();
     };
     u.onerror = retry;
     try {
       // Resume even when a platform incorrectly reports paused=false.
       if(!simple||synth.paused===true)synth.resume?.();
       events.request?.(()=>retry(true));
       synth.speak(u);
     } catch { retry(); }
   }
   next();
   return true;
 }
 function setRate(v){if(!Number.isFinite(v)||v<.6||v>1.4)throw Error("Invalid speech rate");rate=v;}
 function setVoice(id){if(typeof id!=="string"||id.length>512)throw Error("Invalid voice selection");voiceId=id;}
 function setSystemVoice(on){allowSystem=on===true;stop(true);}return {speak,stop,setRate,setVoice,setSystemVoice,isActive:()=>active};
}
const api={clean,chunks,localVoice,controller,systemVoice,profile,voiceList,chooseVoice,voiceStatus,controlText,uniqueLines};if(typeof module!=="undefined"){module.exports=api;return;}
const status=document.getElementById("audio-status"),quickStatus=document.getElementById("audio-quick-status"),notify=t=>{status.textContent=t;quickStatus.textContent=t;};
let watchdog=null;
function clearWatch(){if(watchdog!==null){clearTimeout(watchdog);watchdog=null;}}
const ctl=controller(window.speechSynthesis,window.SpeechSynthesisUtterance,notify,{request(retry){clearWatch();globalThis.characterSpeechState?.(null);watchdog=setTimeout(retry,4500);},start(settings){clearWatch();globalThis.characterSpeechState?.(settings.authored===true?settings.character:null);if(settings.simplePhone===true&&settings.authored===true)notify("Phone speech started. Can you hear the voice?");},complete(){clearWatch();globalThis.characterSpeechState?.(null);},stop(){clearWatch();globalThis.characterSpeechState?.(null);},fallback(text,settings){const exact=clean(settings.recordedLine||text);if(!settings.recordingAttempted&&dialogueBank.lookup(exact,settings))playDialogueRecording(exact,{...settings,speechAttempted:true});}});
const systemOpt=document.getElementById("audio-system"),simpleOpt=document.getElementById("audio-simple-phone");
// Default to system narration for authored game text; remember only the on/off preference.
const systemPreferenceKey="practiceworld.authoredSystemVoice.v1";
try{systemOpt.checked=localStorage.getItem(systemPreferenceKey)!=="off";}catch{systemOpt.checked=true;}
ctl.setSystemVoice(systemOpt.checked);
function rememberSystemVoice(){try{localStorage.setItem(systemPreferenceKey,systemOpt.checked?"on":"off");}catch{/* Storage is optional. */}}
function mediaElement(src){const media=new Audio(src);media.preload="auto";media.volume=1;media.muted=false;media.setAttribute?.("playsinline","");return media;}
const recorded=recordedVoiceKit.player(mediaElement,notify);
const bank=dialogueBank.player(mediaElement,{start(name){globalThis.characterSpeechState?.(name);notify("Recorded character voice playing.");},stop(){globalThis.characterSpeechState?.(null);},complete(){globalThis.characterSpeechState?.(null);notify("");},error:notify,fallback(text,settings){if(!settings.recordingAttempted&&!settings.speechAttempted){notify("Recording could not start. Trying an available speech voice.");ctl.speak(text,{...settings,recordingAttempted:true});}}});
const preferRecordings=document.getElementById("audio-recordings");
// Phones often expose voices that cannot speak reliably. Prefer exact bundled clips
// on touch-first devices; users can still change the preference. No remote opt-in.
if(window.matchMedia?.("(pointer: coarse)")?.matches)preferRecordings.checked=true;
document.getElementById("audio-phone").addEventListener("click",()=>{bank.stop();ctl.stop(true);simpleOpt.checked=false;preferRecordings.checked=true;recorded.play();});
function testPhoneSpeech(){simpleOpt.checked=true;readAuthored("PracticeWorld phone speech test.");}
document.getElementById("audio-phone-enable").addEventListener("click",()=>{systemOpt.checked=true;rememberSystemVoice();ctl.setSystemVoice(true);testPhoneSpeech();});
document.getElementById("audio-phone-speech").addEventListener("click",()=>{if(!systemOpt.checked){notify("Allow system voice for game narration in Audio settings to test the AccessFlow-style phone voice. This does not change private speech.");systemOpt.focus();systemOpt.scrollIntoView({block:"center"});return;}testPhoneSpeech();});
/** Whether the platform currently reports an eligible local English speech voice. */
function hasLocalSpeech(){try{return !!window.SpeechSynthesisUtterance&&voiceList(window.speechSynthesis?.getVoices()||[]).length>0;}catch{return false;}}
/** Play a matched authored recording and cancel all other audio routes first. */
function playDialogueRecording(text,settings){ctl.stop(systemOpt.checked&&simpleOpt.checked);recorded.stop();return bank.play(text,settings,Number(document.getElementById("audio-rate").value)||1);}
/** Prefer recorded lines only when selected or when no local synthesis is available. */
function shouldRecord(text,settings){return settings.systemDefault!==true&&(settings.recorded===true||!(systemOpt.checked&&simpleOpt.checked))&&!!dialogueBank.lookup(text,settings)&&(settings.recorded===true||preferRecordings.checked||!hasLocalSpeech());}
preferRecordings.addEventListener("change",()=>{bank.stop();ctl.stop();notify(preferRecordings.checked?"Bundled character voices preferred.":"Local synthesis preferred when available.");});
document.getElementById("audio-recorded").addEventListener("click",()=>{bank.stop();ctl.stop();recorded.play();});
document.getElementById("audio-system-test").addEventListener("click",()=>{if(!systemOpt.checked){notify("Enable Allow system voice for game narration first. Private messages remain local-only.");return;}readAuthored("PracticeWorld system voice test.",{systemDefault:true});});
const toolbar=document.getElementById("audio-tools"),toggle=document.getElementById("audio-listen"),auto=document.getElementById("audio-auto"),focusAudio=document.getElementById("audio-focus"),scanAudio=document.getElementById("audio-scan"),voiceSelect=document.getElementById("audio-voice");
let listening=false,last=null,lastAutomatic="",scanTarget=null;
const selector="button,a,label,input,textarea,select,h1,h2,h3,h4,h5,h6,p,li,small,strong,footer,[role=status],[aria-label]";
function visible(n){if(!n||n.closest("[hidden],[aria-hidden=true],script,style,template"))return false;for(let p=n;p instanceof Element;p=p.parentElement){if(p.parentElement?.matches("details:not([open])")&&!p.matches("summary"))return false;const s=getComputedStyle(p);if(s.display==="none"||s.visibility==="hidden"||s.visibility==="collapse")return false;}return true;}
function plain(n,isVisible=visible){const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t,parts=[];while(t=w.nextNode()){if(isVisible(t.parentElement))parts.push(t.nodeValue);}return clean(parts.join(" "));}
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
function say(value,settings={},remember=true){recorded.stop();bank.stop();const {simplePhone:previousPhone,...current}=settings;settings=current;if(settings.authored===true&&systemOpt.checked&&simpleOpt.checked&&settings.recorded!==true)settings={...settings,simplePhone:true};const t=clean(value);if(!t)return false;notify("");if(remember)last={text:t,settings};if(shouldRecord(t,settings))return playDialogueRecording(t,settings);return ctl.speak(t,settings);}
function screenLines(){
 // Reuse ancestor visibility within this traversal, including hidden/ARIA-hidden exclusions.
 const readVisible=practiceUI.visibilitySnapshot(n=>n.parentElement,n=>{
  if(n.matches("[hidden],[aria-hidden=true],script,style,template")||(n.parentElement?.matches("details:not([open])")&&!n.matches("summary")))return false;
  const s=getComputedStyle(n);
  return s.display!=="none"&&s.visibility!=="hidden"&&s.visibility!=="collapse";
 });
 const result=[];const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){if(n.nodeType===Node.ELEMENT_NODE&&!readVisible(n))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
 let n;while(n=walk.nextNode()){
 if(n.nodeType===Node.ELEMENT_NODE&&n.matches("button,a,input,textarea,select,summary")){result.push(accessibleText(n,readVisible));continue;}
 if(n.nodeType===Node.TEXT_NODE&&readVisible(n.parentElement)&&!n.parentElement.closest("button,a,input,textarea,select,option,summary")){const t=clean(n.nodeValue);if(t)result.push(t);}
 }
 return uniqueLines(result);
}
function readScreen(){say(screenLines().join(". "));}
function readDraft(){const input=[...document.querySelectorAll("#screen textarea")].filter(visible).map(n=>clean(n.value)).filter(Boolean);const board=document.querySelector("#screen .message");const composed=board&&clean(board.textContent)!=="Your message is empty."?clean(board.textContent):"";say([composed,...input].filter(Boolean).join(". ")||"Your draft is empty.");}
function dialogue(){const h=document.getElementById("screen-title"),reply=document.querySelector("#screen .skill-helper-reply")||document.querySelector("#screen .reply"),speaker=document.querySelector("#screen .skill-dialog h3")||document.querySelector("#screen .life-dialog h3")||document.querySelector("#screen .learner-speech h3"),description=document.querySelector("#screen .panel > p");return {text:[h?.textContent,description?.textContent,speaker?.textContent,reply?.textContent].filter(Boolean).filter((t,i,a)=>a.indexOf(t)===i).join(". "),character:speaker?.parentElement.dataset.character||speaker?.textContent.split(" · ")[0],tone:speaker?.parentElement.dataset.speechTone,line:reply?.textContent};}
function readAuthored(value,settings={}){return say(value,{...settings,authored:true});}
function readDialogue(){const d=dialogue(),settings={authored:true,character:d.character,tone:d.tone,recordedLine:clean(d.line)};readAuthored(shouldRecord(clean(d.line),settings)?d.line:d.text,settings);}
function readFocus(){const h=document.getElementById("screen-title");if(auto.checked&&h&&!/paused/i.test(h.textContent)){const d=dialogue();lastAutomatic=clean(d.text);const settings={authored:true,character:d.character,tone:d.tone,recordedLine:clean(d.line)};readAuthored(shouldRecord(clean(d.line),settings)?d.line:d.text,settings);}}
function readStatus(t){const value=clean(t);if(!value)return;if((auto.checked||focusAudio.checked||scanAudio.checked)&&!lastAutomatic.includes(value)){if(systemOpt.checked&&simpleOpt.checked&&ctl.isActive()&&!scanAudio.checked)return;say(value);}}
function stop(){bank.stop();recorded.stop();ctl.stop(systemOpt.checked&&simpleOpt.checked);last=null;lastAutomatic="";scanTarget?.classList.remove("audio-scan-target");scanTarget=null;}
function refreshVoices(){let voices=[];try{voices=voiceList(window.speechSynthesis?.getVoices()||[]);}catch{}const selected=voiceSelect.value;voiceSelect.replaceChildren(new Option("Automatic local voice",""));for(const v of voices){if(typeof v.voiceURI==="string"&&v.voiceURI)voiceSelect.add(new Option(v.name||v.lang,v.voiceURI));}if([...voiceSelect.options].some(o=>o.value===selected))voiceSelect.value=selected;else ctl.setVoice("");document.getElementById("audio-availability").textContent=voiceStatus(voices);return voices;}
function scanControls(){const primary=[...document.querySelectorAll("nav button:not([data-secondary-scan]),#screen button,#screen input,#screen textarea,#screen select,#screen summary")];const secondary=[...document.querySelectorAll("nav button[data-secondary-scan],#shared-aac button,#shared-aac input,#play-preferences button,#play-preferences input")];return [...primary,...secondary].filter(n=>visible(n)&&!n.disabled&&n.tabIndex!==-1);}
function nextControl(){const list=scanControls(),i=list.indexOf(scanTarget);scanTarget?.classList.remove("audio-scan-target");scanTarget=list.length?list[(i+1)%list.length]:null;if(scanTarget){scanTarget.classList.add("audio-scan-target");say(accessibleText(scanTarget));}else say("No available control.");}
function activateControl(){if(scanTarget&&scanControls().includes(scanTarget)){if(scanTarget.matches("textarea,input:not([type=checkbox]):not([type=radio]),select")){scanTarget.focus();say(accessibleText(scanTarget));}else{const prior=listening;listening=false;try{scanTarget.click();}finally{listening=prior;}}}else say("Choose the next control first.");}
toggle.addEventListener("click",()=>{listening=!listening;toggle.setAttribute("aria-pressed",String(listening));toggle.textContent=listening?"🔊 Listen mode on":"🔊 Listen to text";if(listening)say("Listen mode. Select text or a control to hear it without activating it. Turn listen mode off to play.");else stop();});
document.getElementById("audio-screen").addEventListener("click",readScreen);
const pictureView=document.getElementById("picture-view");
pictureView.addEventListener("click",()=>{const on=document.body.classList.toggle("picture-view");if(!on)document.body.classList.remove("game-view");pictureView.setAttribute("aria-pressed",String(on));say(on?"Picture view. Extra instructions are still available with Read screen. Select Picture view again to show all text.":"Full text view.");});
document.getElementById("audio-settings").addEventListener("click",()=>{document.getElementById("audio-listen").focus();toolbar.scrollIntoView({block:"start"});readAuthored("Audio settings. Choose listen mode, voice, speed, or spoken scanning.");});
document.getElementById("audio-draft").addEventListener("click",readDraft);
document.getElementById("audio-dialogue").addEventListener("click",readDialogue);
document.getElementById("audio-replay").addEventListener("click",()=>{if(last)say(last.text,last.settings);else readDialogue();});
document.getElementById("audio-start").addEventListener("click",()=>{auto.checked=true;focusAudio.checked=true;const available=systemOpt.checked&&simpleOpt.checked?[]:refreshVoices();if(!available.length&&!systemOpt.checked){notify(voiceStatus(available)+" Use Audio settings or the optional system voice below. Test sounds separately.");return;}readAuthored("Welcome to PracticeWorld. You can hear instructions and dialogue. Move to a button to hear its name, then activate it to play. Choose the student town or staff residence. Read screen hears more information. Stop audio stops sound. You can take a break whenever you want.");});
document.getElementById("audio-check").addEventListener("click",()=>{const voices=refreshVoices();if(voices.length)say("Audio is available. If you can hear this, your local speech voice is working.");else notify(voiceStatus(voices)+" Enable an offline voice or use Test phone speech for authored narration.");});
simpleOpt.addEventListener("change",()=>{bank.stop();ctl.stop(true);if(simpleOpt.checked&&!systemOpt.checked){simpleOpt.checked=false;notify("Enable Allow system voice for game narration before using simple phone speech.");return;}if(simpleOpt.checked)readAuthored("PracticeWorld phone speech test.");else notify("Simple phone speech disabled.");});
systemOpt.addEventListener("change",()=>{rememberSystemVoice();bank.stop();if(!systemOpt.checked)simpleOpt.checked=false;ctl.setSystemVoice(systemOpt.checked);if(systemOpt.checked)readAuthored("System game narration enabled. Your own typed and AAC messages still require a local voice.");else notify("System narration disabled. Only local voices will be used.");});
document.getElementById("audio-help").addEventListener("click",()=>say("Audio controls. Read screen reads visible text. Listen to text lets you select a control to hear it without activating it. Turn listen mode off to play. Read my draft speaks your current message. Read focused controls speaks each control as you move to it. Automatic narration reads the current dialogue or instructions. Stop audio stops speech. Choose a speech speed. Replay repeats the last spoken message on this screen. Next control and activate control are manual scanning options."));
document.getElementById("audio-stop").addEventListener("click",()=>{bank.stop();recorded.stop();ctl.stop();globalThis.skillSound?.stop();globalThis.stopRecreationTone?.();notify("");});
document.getElementById("audio-rate").addEventListener("change",e=>ctl.setRate(Number(e.target.value)));
voiceSelect.addEventListener("change",()=>{bank.stop();ctl.stop();ctl.setVoice(voiceSelect.value);say("Voice selected.");});
window.speechSynthesis?.addEventListener?.("voiceschanged",refreshVoices);refreshVoices();
auto.addEventListener("change",()=>{if(auto.checked)readFocus();else stop();});
document.getElementById("audio-next-control").addEventListener("click",nextControl);
document.getElementById("audio-activate-control").addEventListener("click",activateControl);
document.addEventListener("click",e=>{if(!listening||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start,[data-explicit-audio]"))return;const n=targetFor(e.target);if(!n)return;e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));},true);
document.addEventListener("focusin",e=>{if((!listening&&!focusAudio.checked)||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start")||(systemOpt.checked&&simpleOpt.checked&&e.target.closest("[data-explicit-audio]")))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select"))say(accessibleText(n));});
document.addEventListener("keydown",e=>{if(!listening||(toolbar.contains(e.target)||e.target.closest("#audio-quick"))||e.target.closest("#audio-start,[data-explicit-audio]")||!["Enter"," "].includes(e.key))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select")){e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));}},true);
/** Explicit recording request, available only for a matched authored line. */
function readRecording(value,settings={}){return say(value,{...settings,authored:true,recorded:true});}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
globalThis.practiceAudio={stop,readFocus,readText:say,readAuthored,readRecording,readStatus,screenLines};
})();