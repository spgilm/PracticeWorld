/**
 * Shared communication panel, transient message composition and custom vocabulary. Never sends draft text to gameplay or persistence.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

// Visit-local UI state, never written to storage or transmitted.
let sharedAACGroup="quick",sharedAACCustomDraft="";

/**
 * Install the persistent optional AAC panel beside the navigation.
 * @returns {void} Creates DOM and binds a native toggle; call once during shell startup.
 */
function installSharedAAC(){
 const nav=document.querySelector('nav[aria-label="Practice modes"]'),root=el("section",undefined,"shared-aac");
 root.id="shared-aac";root.hidden=true;root.setAttribute("aria-label","Shared communication tools");
 const toggle=button("Talk",()=>{closeAudioSettings(false);root.hidden=!root.hidden;toggle.setAttribute("aria-expanded",String(!root.hidden));if(!root.hidden){const prefs=document.getElementById("play-preferences");if(!prefs.hidden)document.getElementById("play-preferences-toggle").click();refreshSharedAAC();root.querySelector("h2").focus();}else{stopSpeech();toggle.focus();}});
 toggle.id="shared-aac-toggle";toggle.setAttribute("aria-label","Talk: communication tools");toggle.dataset.explicitAudio="true";toggle.dataset.secondaryScan="true";toggle.setAttribute("aria-controls",root.id);toggle.setAttribute("aria-expanded","false");nav.append(toggle);nav.after(root);
}
/**
 * Close and clear the shared AAC DOM on session reset.
 * @returns {void} Hides panel and resets toggle expanded state.
 */
function resetSharedAAC(){sharedAACGroup="quick";sharedAACCustomDraft="";const root=document.getElementById("shared-aac");if(root){root.hidden=true;root.replaceChildren();document.getElementById("shared-aac-toggle").setAttribute("aria-expanded","false");}}
/**
 * Render the communication board using the current transient draft and vocabulary.
 * @returns {void} Rebuilds board and binds composition, local speech, break and close actions; does not persist messages.
 */
function refreshSharedAAC(){
 const root=document.getElementById("shared-aac");root.replaceChildren();const h=el("h2","Communication tools");h.tabIndex=-1;root.append(h);
 const msg=el("p",sharedDraft.join(" ")||"Your message is empty.","world-message");msg.setAttribute("aria-live","polite");root.append(el("h3","My message"),msg);
 const feedback=el("p",undefined,"world-aac-feedback");feedback.setAttribute("role","status");root.append(feedback);
 const sync=()=>{msg.textContent=sharedDraft.join(" ")||"Your message is empty.";feedback.textContent="";};
 const close=()=>{stopSpeech();root.hidden=true;const toggle=document.getElementById("shared-aac-toggle");toggle.setAttribute("aria-expanded","false");toggle.focus();};
 const actions=el("div",undefined,"world-aac-actions");actions.setAttribute("role","group");actions.setAttribute("aria-label","Message actions");
 const action=(label,name,fn,cls)=>{const b=button(label,fn,cls);b.setAttribute("aria-label",name);b.dataset.scanSecondary="true";return b;};
 const speak=action("Speak","Speak shared message",()=>practiceAudio.readText(sharedDraft.join(" ")),"world-say");speak.dataset.explicitAudio="true";
 actions.append(speak,action("Break","Request a break",()=>{close();document.getElementById("pause").click();}),action("Undo","Undo shared word",()=>{stopSpeech();sharedDraft=sharedDraft.slice(0,-1);sync();}),action("Clear","Clear shared message",()=>{stopSpeech();sharedDraft=[];sync();}));
 root.append(actions);
 const board=el("div",undefined,"board world-aac-board");
 const categories=el("div",undefined,"world-aac-categories");categories.setAttribute("role","group");categories.setAttribute("aria-label","Word categories");
 const all=A.board("all",personalWords),quick=["water","a break","help","yes","no","more time","stop","thank you"];
 function draw(){
  board.replaceChildren();const entries=sharedAACGroup==="quick"?[...quick.map(w=>all.find(([word])=>word===w)).filter(Boolean),...A.board("custom",personalWords)]:A.board(sharedAACGroup,personalWords);
  for(const [i,[word,symbol]] of entries.entries()){
   const b=button(word,()=>{if(sharedDraft.length<24){sharedDraft=[...sharedDraft,word];sync();}else{
    feedback.textContent="Message full. Undo a word or clear the message to add more.";
    if(!isPracticePaused())practiceAudio.readStatus(feedback.textContent);
   }},"world-aac-tile tone-"+["sky","sun","mint","lilac","rose"][i%5]);
   const kind=worldAACSticker(word);if(kind)b.prepend(worldSticker(kind));else{const icon=el("span",symbol,"world-aac-symbol");icon.setAttribute("aria-hidden","true");b.prepend(icon);}b.dataset.scan="true";b.dataset.word=word;board.append(b);
  }
  for(const b of categories.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.group===sharedAACGroup));
 }
 for(const [id,label] of [["quick","Quick words"],["all","All"],["core","Core"],["support","Needs"],["repair","Clarify"],["custom","My words"]]){
  const b=button(label,()=>{sharedAACGroup=id;draw();});b.dataset.group=id;b.dataset.scanSecondary="true";categories.append(b);
 }
 root.append(categories,board);draw();
 const input=el("input");input.id="shared-custom-word";input.maxLength=40;input.setAttribute("aria-label","Shared custom word");input.value=sharedAACCustomDraft;
 input.addEventListener("input",()=>{sharedAACCustomDraft=input.value;});
 const label=el("label","Shared custom word");label.htmlFor=input.id;
 const custom=el("div",undefined,"world-aac-custom");
 const add=button("Add shared word",()=>{
  try{
   personalWords=A.addCustom(personalWords,input.value);
   const word=personalWords.at(-1);sharedAACCustomDraft="";
   if(!["all","quick","custom"].includes(sharedAACGroup))sharedAACGroup="custom";
   refreshSharedAAC();
   [...root.querySelectorAll(".world-aac-tile")].find(b=>b.dataset.word===word)?.focus();
  }catch{announce("Choose a new word up to 40 characters.");}
 });
 add.dataset.scanSecondary="true";
 custom.append(label,input,add);
 const done=button("Close communication tools",close);done.dataset.scanSecondary="true";
 root.append(custom,...manualScanControls(root),done);
}
