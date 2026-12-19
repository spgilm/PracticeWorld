/**
 * Shared communication panel, transient message composition and custom vocabulary. Never sends draft text to gameplay or persistence.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

// AccessFlow authored vocabulary. Selecting a tile edits only the private draft.
const sharedVocabulary = {
  phrases: [
    ["I want that", "🤲"],
    ["I need help", "🙋"],
    ["I need a break", "🧘"],
    ["I don’t understand", "❓"],
    ["Say it again", "🔁"],
    ["Show me", "👀"],
    ["This is too much", "🧱"],
    ["I’m finished", "✅"],
    ["I need a drink", "💧"],
    ["I need the bathroom", "🚻"],
    ["Something hurts", "⚠️"],
    ["I need more time", "⏳"]
  ],
  sensory: [
    ["I need quiet", "🤫"],
    ["It is too loud", "🔇"],
    ["I want headphones", "🎧"],
    ["I need a break", "🧘"],
    ["I need a walk", "🚶"],
    ["I want music", "🎵"],
    ["I need space", "↔️"],
    ["Please dim the lights", "💡"]
  ],
  feelings: [
    ["Happy", "🙂"],
    ["Sad", "😢"],
    ["Mad", "😠"],
    ["Worried", "😟"],
    ["Confused", "😕"],
    ["Tired", "😴"],
    ["Sick", "🤒"],
    ["Excited", "🤩"]
  ],
};

const aacGroups=[
  ["quick","Quick words"],["all","All"],["core","Core"],["support","Needs"],
  ["repair","Clarify"],["phrases","Phrases"],["feelings","Feelings"],
  ["sensory","Sensory"],["custom","My words"]
];
const boardPreferences=new Map();
const inactiveBoards=new Map();

/** Move the live word list and both drafts together. Never write them to storage. */
function switchPracticeBoard(previous,next) {
  if(previous===next) return;
  stopSpeech();
  inactiveBoards.set(previous,{personalWords,personalDraft,sharedDraft});
  const saved=inactiveBoards.get(next);
  personalWords=saved?.personalWords ?? [];
  personalDraft=saved?.personalDraft ?? [];
  sharedDraft=saved?.sharedDraft ?? [];
  inactiveBoards.delete(next);
  document.getElementById("shared-aac")?.replaceChildren();
}

function boardSettings(profile,preferences,board) {
  const panel=el("details",undefined,"aac-settings");
  const select=el("select");
  for(const [id,label] of aacGroups) {
    const option=el("option",label);
    option.value=id;
    select.append(option);
  }
  select.value=preferences.start;
  select.onchange=()=>{preferences.start=select.value;};
  const start=el("label","Open next time on");
  start.append(select);
  const large=el("input");
  large.type="checkbox";
  large.checked=preferences.large;
  large.onchange=()=>{
    preferences.large=large.checked;
    board.classList.toggle("large-tiles",large.checked);
  };
  board.classList.toggle("large-tiles",large.checked);
  const size=el("label");
  size.append(large,document.createTextNode("Larger tiles"));
  panel.append(el("summary","Board settings · "+profile),start,size,
    el("p","Switch profiles in My day. Settings last until reload. Anyone in this tab can switch profiles."));
  return panel;
}

/**
 * Install the persistent optional AAC panel beside the navigation.
 * @returns {void} Creates DOM and binds a native toggle; call once during shell startup.
 */
function installSharedAAC(){
 const nav=document.querySelector('nav[aria-label="Practice modes"]'),root=el("dialog",undefined,"shared-aac");
 root.id="shared-aac";root.setAttribute("aria-label","Shared communication tools");
 const toggle=button("Open communication tools",()=>{if(root.open){root.close();}else{refreshSharedAAC();root.showModal();toggle.setAttribute("aria-expanded","true");root.querySelector("h2").focus();}});
 toggle.id="shared-aac-toggle";toggle.dataset.secondaryScan="true";toggle.setAttribute("aria-controls",root.id);toggle.setAttribute("aria-expanded","false");
 // A native dialog closes on Escape too (not only the two explicit close buttons), so centralize the shared cleanup here instead of duplicating it at every close path.
 root.addEventListener("close",()=>{stopSpeech();toggle.setAttribute("aria-expanded","false");restoreDialogFocus(root,toggle);});
 nav.append(toggle);nav.after(root);
}
/**
 * Close and clear the shared AAC DOM on session reset.
 * @returns {void} Hides panel and resets toggle expanded state. Clears the `open` attribute directly rather than calling close(), so a mid-session reset does not also fire the close-cleanup's focus change.
 */
function resetSharedAAC(){inactiveBoards.clear();const root=document.getElementById("shared-aac");if(root){root.open=false;root.replaceChildren();document.getElementById("shared-aac-toggle").setAttribute("aria-expanded","false");}}
/**
 * Render the communication board using the current transient draft and vocabulary.
 * @returns {void} Rebuilds board and binds composition, local speech, break and close actions; does not persist messages.
 */
function refreshSharedAAC(selectedGroup){
 const profile=dayWorkspace.profile();
 if(!boardPreferences.has(profile)) boardPreferences.set(profile,{start:"quick",large:false});
 const preferences=boardPreferences.get(profile);
 const root=document.getElementById("shared-aac");root.replaceChildren();const h=el("h2","Communication tools");h.tabIndex=-1;const header=el("div",undefined,"audio-tools-header");header.append(h,dialogExit(root,"Close communication tools"));root.append(header);
 const msg=el("p",sharedDraft.join(" ")||"Your message is empty.","world-message");msg.setAttribute("aria-live","polite");root.append(el("h3","My message"),msg);
 const board=el("div",undefined,"board world-aac-board");
 const sync=()=>{msg.textContent=sharedDraft.join(" ")||"Your message is empty.";};
 const categories=el("div",undefined,"world-aac-categories");let group=selectedGroup ?? preferences.start;
 const all=A.board("all",personalWords),quick=["water","a break","help","yes","no","more time","stop","thank you"];
 function draw(){
  board.replaceChildren();
  const extended=sharedVocabulary[group];
  board.classList.toggle("phrase-board",Boolean(extended));
  const entries=extended || (group==="quick"?[...quick.map(w=>all.find(([word])=>word===w)).filter(Boolean),...A.board("custom",personalWords)]:A.board(group,personalWords));
  if(!entries.length) board.append(el("p","Add a word below to start your board."));
  for(const [i,[word,symbol]] of entries.entries()){const b=button(word,()=>{if(sharedDraft.length<24){sharedDraft=[...sharedDraft,word];sync();}},"world-aac-tile tone-"+["sky","sun","mint","lilac","rose"][i%5]);const kind=worldAACSticker(word);if(kind)b.prepend(worldSticker(kind));else{const icon=el("span",symbol,"world-aac-symbol");icon.setAttribute("aria-hidden","true");b.prepend(icon);}b.dataset.scan="true";board.append(b);}
  for(const b of categories.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.group===group));
 }
 categories.setAttribute("role","group");
 categories.setAttribute("aria-label","Word categories");
 for(const [id,label] of aacGroups){
  const b=button(label,()=>{group=id;draw();});
  b.dataset.group=id;
  categories.append(b);
 }
 root.append(boardSettings(profile,preferences,board),categories,board);
 draw();
 const input=el("input");input.maxLength=40;input.setAttribute("aria-label","Shared custom word");
 const custom=el("div",undefined,"world-aac-custom");custom.append(input,button("Add shared word",()=>{try{personalWords=A.addCustom(personalWords,input.value);refreshSharedAAC("custom");root.querySelector("h2").focus();}catch{announce("Choose a new word up to 40 characters.");}}));const actions=el("div",undefined,"world-aac-actions");actions.append(button("Undo shared word",()=>{sharedDraft=sharedDraft.slice(0,-1);sync();}),button("Clear shared message",()=>{sharedDraft=[];sync();}),button("Speak shared message",()=>practiceAudio.readText(sharedDraft.join(" "))),button("Request a break",()=>document.getElementById("pause").click()));actions.children[2].classList.add("world-say");root.append(actions,custom,...manualScanControls(root));
}
