/**
 * ui-avatar.js — One-category-at-a-time avatar editor. Drafts change preview only until explicitly applied; saving is voluntary and separate.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// One appearance category at a time. Drafts are not applied until the player chooses Use this avatar.
let avatarProfile=(()=>{try{return avatarKit.load(localStorage);}catch{return avatarKit.start();}})();
globalThis.practiceAvatarProfile=avatarProfile;
let avatarDraft=null,avatarCategory="skin",avatarOrigin="home",avatarPaused=false;
let avatarUndo=[],avatarPortrait=false;
const avatarCategories=[["skin","Skin tone"],["style","Hair style"],["hair","Hair color"],["eyes","Eye color"],["glasses","Glasses"],["facial","Facial hair"],["top","Top style"],["outfit","Clothing color"],["pants","Pants color"],["accessory","Accessory"]];
function syncAvatar(profile){
 avatarProfile=avatarKit.sanitize(profile);globalThis.practiceAvatarProfile=avatarProfile;globalThis.practiceAvatarAccessory=avatarProfile.accessory;
 personal={...personal,outfit:avatarProfile.outfit};rec={...rec,accessory:avatarProfile.accessory};
 if(roomGame)roomGame={...roomGame,avatar:avatarProfile.outfit};
}
function newAvatarRoom(role){return {...G.start(role),avatar:avatarProfile.outfit};}
function openAvatarEditor(){avatarUndo=[];avatarPortrait=false;avatarOrigin=mode;avatarDraft={...avatarProfile};avatarCategory="skin";avatarPaused=false;mode="avatar";render();focusTitle();}
function exitAvatarEditor(apply){if(apply)syncAvatar(avatarDraft);avatarDraft=null;avatarUndo=[];avatarPaused=false;mode=avatarOrigin;render();focusTitle();}
function renderAvatarEditor(){
 const p=panel("Make your avatar");p.classList.add("world-avatar-editor");
 if(avatarPaused){p.append(el("p","Take your time."),button("Keep customizing",()=>{avatarPaused=false;render();focusTitle();},"primary"),button("Cancel changes",()=>exitAvatarEditor(false)));return;}
 p.append(el("p","Try a look. Choose “Use this avatar” when you’re ready.","player-role"));
 const preview=el("section",undefined,"avatar-editor-preview");preview.setAttribute("aria-label","Your avatar preview");
 const studio=el("div",undefined,"avatar-studio");
 const mirror=el("div",undefined,"avatar-mirror");
 const tools=el("div",undefined,"mirror-tools");
 const zoom=button("Close-up",()=>{avatarPortrait=!avatarPortrait;refresh();});
 zoom.dataset.scan="true";
 const undo=button("Undo",()=>{
  if(!avatarUndo.length)return;
  avatarDraft=avatarUndo.pop();
  refresh();draw();announce("Last change undone.");
 });
 function refresh(){
  const player=characterIllustration("Player","waiting",avatarDraft.outfit,avatarDraft);
  if(avatarPortrait)player.setAttribute("viewBox","30 0 180 175");
  preview.replaceChildren(player);
  zoom.textContent=avatarPortrait?"Full body":"Close-up";
  undo.setAttribute("aria-disabled",String(!avatarUndo.length));
 }
 function change(next){
  avatarUndo.push(avatarDraft);
  if(avatarUndo.length>50)avatarUndo.shift();
  avatarDraft=next;refresh();
 }
 undo.dataset.scan="true";
 tools.append(zoom,undo);mirror.append(preview,tools);refresh();
 const settings=el("div");
 studio.append(mirror,settings);p.append(studio);
 const tabs=el("div",undefined,"avatar-editor-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Appearance categories");
 const choices=el("section",undefined,"avatar-editor-choices");
 const draw=()=>{
  choices.replaceChildren(el("h3",avatarCategories.find(c=>c[0]===avatarCategory)[1]));const grid=el("div",undefined,"avatar-option-grid");
  const swatchesOnly=avatarCategory==="skin";
  if(swatchesOnly) grid.classList.add("skin-swatches");
  for(const [id,label,color] of avatarKit.options[avatarCategory]){
   const b=button(swatchesOnly?"":label,()=>{if(avatarDraft[avatarCategory]!==id)change(avatarKit.update(avatarDraft,avatarCategory,id));for(const option of grid.querySelectorAll("button"))option.setAttribute("aria-pressed",String(option.dataset.value===id));if(!swatchesOnly) summary.textContent="Selected: "+label;},"avatar-option");
   if(swatchesOnly) b.setAttribute("aria-label",label);
   b.dataset.value=id;b.dataset.scan="true";b.setAttribute("aria-pressed",String(avatarDraft[avatarCategory]===id));
   if(color){const swatch=el("span",undefined,"avatar-color-swatch");swatch.style.backgroundColor=color;swatch.setAttribute("aria-hidden","true");b.prepend(swatch);}
   else {const sample=characterIllustration("Player","waiting",avatarDraft.outfit,avatarKit.update(avatarDraft,avatarCategory,id));sample.setAttribute("viewBox",avatarCategory==="accessory"?"20 0 200 250":avatarCategory==="top"?"20 102 200 138":"40 0 160 158");b.prepend(sample);}
   grid.append(b);
  }
  choices.append(grid);
  const summary=el("p");
  if(!swatchesOnly){
   summary.textContent="Selected: "+avatarKit.options[avatarCategory].find(o=>o[0]===avatarDraft[avatarCategory])[1];
   summary.setAttribute("aria-live","polite");
   choices.append(summary);
  }
  for(const b of tabs.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.category===avatarCategory));
 };
 for(const [id,label] of avatarCategories){const b=button(label,()=>{avatarCategory=id;avatarPortrait=["style","hair","eyes","glasses","facial"].includes(id);refresh();draw();});b.dataset.category=id;b.dataset.scan="true";tabs.append(b);}
 settings.append(tabs,choices);draw();
 const actions=el("div",undefined,"world-support");actions.append(worldTile("Use this avatar",()=>exitAvatarEditor(true),"yes","mint"),worldTile("Cancel changes",()=>exitAvatarEditor(false),"no","rose"));p.append(actions);
 const advanced=el("details",undefined,"learner-more");advanced.append(el("summary","Save or reset appearance"),el("p","Your appearance stays for this visit. Save it on this browser only if you want it remembered. On a shared device, anyone using this browser may see it."));
 advanced.append(button("Remember on this device",()=>{try{avatarKit.save(localStorage,avatarDraft);exitAvatarEditor(true);announce("Avatar saved on this device.");}catch{announce("Device storage is unavailable. Use this avatar for this visit instead.");}}),button("Forget saved appearance",()=>{try{avatarKit.forget(localStorage);announce("Saved appearance removed from this device.");}catch{announce("Device storage is unavailable.");}}),button("Reset appearance",()=>{change(avatarKit.start());render();focusTitle();}));
 p.append(advanced,...manualScanControls(p),button("Take a break",()=>{avatarPaused=true;render();focusTitle();}));
}
