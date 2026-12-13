(()=>{
"use strict";
const frequencies={pick:330,place:440,remove:290,return:260};
function frequency(action){return Object.hasOwn(frequencies,action)?frequencies[action]:null;}
if(typeof module!=="undefined"){module.exports={frequency};return;}
let context=null,active=null;function stop(){if(active){try{active.stop();}catch{}active=null;}}
function play(action){const f=frequency(action);if(!f||!document.getElementById("scene-sound")?.checked)return false;stop();try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;context=context||new AC();if(context.state!=="running"){context.resume().catch(()=>{});return false;}const o=context.createOscillator(),g=context.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.035,context.currentTime);g.gain.exponentialRampToValueAtTime(.001,context.currentTime+.09);o.connect(g).connect(context.destination);active=o;o.onended=()=>{o.disconnect();g.disconnect();if(active===o)active=null;};o.start();o.stop(context.currentTime+.1);return true;}catch{return false;}}
document.getElementById("scene-sound").addEventListener("change",()=>{if(!document.getElementById("scene-sound").checked)stop();});document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});globalThis.skillSound={play,stop};
})();