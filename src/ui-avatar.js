/**
 * ui-avatar.js — One-category-at-a-time avatar editor. Drafts change preview only until explicitly applied; saving is voluntary and separate.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// One appearance category at a time. Drafts are not applied until the player chooses Use this avatar.
let avatarProfile=(()=>{try{return avatarKit.load(localStorage);}catch{return avatarKit.start();}})();
globalThis.practiceAvatarProfile=avatarProfile;
let avatarDraft=null,avatarCategory="skin",avatarOrigin="home",avatarPaused=false;
const avatarCategories=[["skin","Skin tone"],["style","Hair style"],["hair","Hair color"],["eyes","Eye color"],["glasses","Glasses"],["facial","Facial hair"],["outfit","Clothing color"],["accessory","Accessory"]];
function syncAvatar(profile){
 avatarProfile=avatarKit.sanitize(profile);globalThis.practiceAvatarProfile=avatarProfile;globalThis.practiceAvatarAccessory=avatarProfile.accessory;
 personal={...personal,outfit:avatarProfile.outfit};rec={...rec,accessory:avatarProfile.accessory};
 if(roomGame)roomGame={...roomGame,avatar:avatarProfile.outfit};
}
function newAvatarRoom(role){return {...G.start(role),avatar:avatarProfile.outfit};}
function openAvatarEditor(){avatarOrigin=mode;avatarDraft={...avatarProfile};avatarCategory="skin";avatarPaused=false;mode="avatar";render();focusTitle();}
function exitAvatarEditor(apply){if(apply)syncAvatar(avatarDraft);avatarDraft=null;avatarPaused=false;mode=avatarOrigin;render();focusTitle();}
function renderAvatarEditor(){
 const p=panel("Make your avatar");p.classList.add("world-avatar-editor");
 if(avatarPaused){p.append(el("p","Take your time."),button("Keep customizing",()=>{avatarPaused=false;render();focusTitle();},"primary"),button("Cancel changes",()=>exitAvatarEditor(false)));return;}
 p.append(el("p","Choose how your character looks. You can change anything, or keep the original avatar.","player-role"));
 const preview=el("section",undefined,"avatar-editor-preview");preview.setAttribute("aria-label","Your avatar preview");
 const backdrop=worldWelcomeArt();preview.append(backdrop,characterIllustration("Player","waiting",avatarDraft.outfit,avatarDraft));
 p.append(preview);
 const tabs=el("div",undefined,"avatar-editor-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Appearance categories");
 const choices=el("section",undefined,"avatar-editor-choices");
 const draw=()=>{
  choices.replaceChildren(el("h3",avatarCategories.find(c=>c[0]===avatarCategory)[1]));const grid=el("div",undefined,"avatar-option-grid");
  for(const [id,label,color] of avatarKit.options[avatarCategory]){
   const accessibleLabel=color?avatarCategories.find(c=>c[0]===avatarCategory)[1]+" option "+(grid.children.length+1):label;
   const b=button(accessibleLabel,()=>{avatarDraft=avatarKit.update(avatarDraft,avatarCategory,id);preview.replaceChildren(worldWelcomeArt(),characterIllustration("Player","waiting",avatarDraft.outfit,avatarDraft));for(const option of grid.querySelectorAll("button"))option.setAttribute("aria-pressed",String(option.dataset.value===id));summary.textContent="Selected: "+accessibleLabel;},"avatar-option tone-"+["sky","lilac","mint","sun","rose"][grid.children.length%5]);
   b.dataset.value=id;b.dataset.scan="true";b.setAttribute("aria-pressed",String(avatarDraft[avatarCategory]===id));
   if(color){grid.classList.add("avatar-swatch-grid");b.classList.remove("tone-"+["sky","lilac","mint","sun","rose"][grid.children.length%5]);b.classList.add("avatar-swatch-option");b.setAttribute("aria-label",accessibleLabel);b.replaceChildren();const swatch=el("span",undefined,"avatar-color-swatch");swatch.style.backgroundColor=color;swatch.setAttribute("aria-hidden","true");b.prepend(swatch);}
   else {const sample=characterIllustration("Player","waiting",avatarDraft.outfit,avatarKit.update(avatarDraft,avatarCategory,id));sample.setAttribute("viewBox",avatarCategory==="accessory"?"0 0 240 340":"46 5 150 150");b.prepend(sample);}
   grid.append(b);
  }const selectedIndex=avatarKit.options[avatarCategory].findIndex(o=>o[0]===avatarDraft[avatarCategory]);const selected=avatarKit.options[avatarCategory][selectedIndex];const summary=el("p","Selected: "+(selected[2]?avatarCategories.find(c=>c[0]===avatarCategory)[1]+" option "+(selectedIndex+1):selected[1]));summary.setAttribute("aria-live","polite");if(grid.classList.contains("avatar-swatch-grid"))summary.className="visually-hidden";choices.append(grid,summary);
  for(const b of tabs.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.category===avatarCategory));
 };
 for(const [id,label] of avatarCategories){const b=button(label,()=>{avatarCategory=id;draw();});b.dataset.category=id;b.dataset.scan="true";tabs.append(b);}
 p.append(tabs,choices);draw();
 const actions=el("div",undefined,"world-support");actions.append(worldTile("Use this avatar",()=>exitAvatarEditor(true),"yes","mint"),worldTile("Cancel changes",()=>exitAvatarEditor(false),"no","rose"));p.append(actions);
 const advanced=el("details",undefined,"learner-more");advanced.append(el("summary","Save or reset appearance"),el("p","Your appearance stays for this visit. Save it on this browser only if you want it remembered. On a shared device, anyone using this browser may see it."));
 advanced.append(button("Remember on this device",()=>{try{avatarKit.save(localStorage,avatarDraft);exitAvatarEditor(true);announce("Avatar saved on this device.");}catch{announce("Device storage is unavailable. Use this avatar for this visit instead.");}}),button("Forget saved appearance",()=>{try{avatarKit.forget(localStorage);announce("Saved appearance removed from this device.");}catch{announce("Device storage is unavailable.");}}),button("Reset appearance",()=>{avatarDraft=avatarKit.start();render();focusTitle();}));
 p.append(advanced,...manualScanControls(p),button("Take a break",()=>{avatarPaused=true;render();focusTitle();}));
}
