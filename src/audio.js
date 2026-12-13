(()=>{
"use strict";
function clean(s){return String(s??"").replace(/\s+/g," ").trim();}
function chunks(value,limit=180){if(!Number.isInteger(limit)||limit<20||limit>500)throw Error("Invalid speech chunk limit");const words=clean(value).split(" ").filter(Boolean),out=[];let part="";for(const word of words){if(word.length>limit){if(part){out.push(part);part="";}for(let i=0;i<word.length;i+=limit)out.push(word.slice(i,i+limit));}else if(part.length+word.length+(part?1:0)>limit){out.push(part);part=word;}else part+=(part?" ":"")+word;}if(part)out.push(part);return out;}
function localVoice(voices,lang="en"){return voices.find(v=>v.localService&&v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.localService&&v.lang.toLowerCase().split("-")[0]===lang.toLowerCase().split("-")[0])||null;}
function controller(synth,Utterance,notify=()=>{}){
 let generation=0,active=false,rate=1;
 function stop(){generation++;active=false;synth?.cancel();}
 function speak(text){stop();const parts=chunks(text);if(!parts.length)return false;if(!synth||!Utterance){notify("Read-aloud is unavailable on this device.");return false;}const voice=localVoice(synth.getVoices(),"en-US");if(!voice){notify("No local English speech voice is available. Install or enable an offline English voice in your device settings.");return false;}const owner=generation;active=true;let i=0;function next(){if(owner!==generation)return;if(i>=parts.length){active=false;return;}const u=new Utterance(parts[i++]);u.voice=voice;u.lang=voice.lang;u.rate=rate;let settled=false;u.onend=()=>{if(settled)return;settled=true;next();};u.onerror=()=>{if(settled)return;settled=true;if(owner===generation){generation++;active=false;notify("Read-aloud stopped. You can try again.");}};try{synth.speak(u);}catch{settled=true;generation++;active=false;notify("Read-aloud is unavailable.");}}next();return true;}
 function setRate(v){if(!Number.isFinite(v)||v<.6||v>1.4)throw Error("Invalid speech rate");rate=v;}
 return {speak,stop,setRate,isActive:()=>active};
}
const api={clean,chunks,localVoice,controller};if(typeof module!=="undefined"){module.exports=api;return;}
const status=document.getElementById("audio-status"),notify=t=>{status.textContent=t;};
const ctl=controller(window.speechSynthesis,window.SpeechSynthesisUtterance,notify);
const toolbar=document.getElementById("audio-tools"),toggle=document.getElementById("audio-listen"),auto=document.getElementById("audio-auto"),focusAudio=document.getElementById("audio-focus");
let listening=false;
function accessibleText(node){
 if(!node||node.closest("[hidden],[aria-hidden=true]"))return "";
 if(node.matches("input,textarea,select")){const label=[...node.labels||[]].map(n=>clean(n.textContent)).join(" ");return clean(label||node.getAttribute("aria-label")||"Input")+".";}
 return clean(node.getAttribute("aria-label")||node.textContent);
}
function targetFor(node){if(!(node instanceof Element))return null;return node.closest("button,a,label,input,textarea,select,h1,h2,h3,h4,p,li,small,strong,footer")||node.closest("[aria-label]");}
function say(value){notify("");return ctl.speak(value);}
function readScreen(){
 const nodes=[...document.querySelectorAll("header > span,main h1,main h2,main h3,main h4,main p,main button,main a,main label,main li,main small,main strong,header a,header label,footer")];
 const lines=[];for(const n of nodes){if(n.closest("#audio-tools,[hidden],[aria-hidden=true],.spatial-tile")||n.closest("button")&& !n.matches("button"))continue;const text=accessibleText(n);if(text&&lines.at(-1)!==text)lines.push(text);}
 say(lines.join(". "));
}
function readDraft(){const input=[...document.querySelectorAll("#screen textarea")].map(n=>clean(n.value)).filter(Boolean);const board=document.querySelector("#screen .message");const composed=board&&clean(board.textContent)!=="Your message is empty."?clean(board.textContent):"";say([composed,...input].filter(Boolean).join(". ")||"Your draft is empty.");}
function readFocus(){const h=document.getElementById("screen-title"),reply=document.querySelector("#screen .reply"),description=document.querySelector("#screen .panel > p");if(auto.checked&&h&&!/paused/i.test(h.textContent))say([h.textContent,reply?.textContent||description?.textContent].filter(Boolean).join(". "));}
toggle.addEventListener("click",()=>{listening=!listening;toggle.setAttribute("aria-pressed",String(listening));toggle.textContent=listening?"🔊 Listen mode on":"🔊 Listen to text";if(listening)say("Listen mode. Select text or a control to hear it without activating it. Turn listen mode off to play.");else ctl.stop();});
document.getElementById("audio-screen").addEventListener("click",readScreen);
document.getElementById("audio-draft").addEventListener("click",readDraft);
document.getElementById("audio-help").addEventListener("click",()=>say("Audio controls. Read screen reads visible text. Listen to text lets you select a control to hear it without activating it. Turn listen mode off to play. Read my draft speaks your current message. Read focused controls speaks each control as you move to it. Automatic narration reads the current dialogue or instructions. Stop audio stops speech. Choose a speech speed."));
document.getElementById("audio-stop").addEventListener("click",()=>{ctl.stop();notify("");});
document.getElementById("audio-rate").addEventListener("change",e=>ctl.setRate(Number(e.target.value)));
auto.addEventListener("change",()=>{if(auto.checked)readFocus();else ctl.stop();});
document.addEventListener("click",e=>{if(!listening||toolbar.contains(e.target))return;const n=targetFor(e.target);if(!n)return;e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));},true);
document.addEventListener("focusin",e=>{if((!listening&&!focusAudio.checked)||toolbar.contains(e.target))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select"))say(accessibleText(n));});
document.addEventListener("keydown",e=>{if(!listening||toolbar.contains(e.target)||!["Enter"," "].includes(e.key))return;const n=targetFor(e.target);if(n&&n.matches("button,a,input,textarea,select")){e.preventDefault();e.stopImmediatePropagation();say(accessibleText(n));}},true);
globalThis.practiceAudio={stop:()=>ctl.stop(),readFocus,readText:say};
})();