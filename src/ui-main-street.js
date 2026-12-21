/** ui-main-street.js — The Main Street screen and each place's own screen. */
function openMainStreet(){
  const dialog=dayWorkspace.open("Main Street");
  dialog.classList.add("lessons","main-street");
  dialog.addEventListener("close",stopSpeech,{once:true});
  dialog.append(el("p","Ten more places in town. Pick one to visit.","vs-note"));
  const grid=el("div",undefined,"main-street-grid");
  for(const place of townPlaces.places){
    const b=button("",()=>{ dialog.close(); openTownPlace(place.id); },"main-street-place");
    b.dataset.place=place.id;
    b.append(sceneWithPeople(place.setting,"practice-thumbnail",place.cast.slice(0,1)),el("span",place.title));
    grid.append(b);
  }
  dialog.append(grid);
}
function openTownPlace(id){
  const place=townPlaces.find(id); if(!place) return;
  globalThis.practiceEvents?.emit("place-visited",{id:place.id});
  const dialog=dayWorkspace.open(place.title);
  dialog.classList.add("lessons","town-place");
  dialog.dataset.place=place.id;
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div"); dialog.append(page);
  function home(){
    page.replaceChildren(sceneWithPeople(place.setting,"role-scene",place.cast),photoPack.figure(place.setting));
    if(place.note) page.append(el("p",place.note,"place-note"));
    page.append(el("p","In this room: "+place.cast.join(" and ")+".","vs-note"),el("p","Gus says: "+place.tip,"place-tip"));
    const stories=jobCommunity.stories.filter(s=>s.group===place.id);
    const list=el("div",undefined,"lesson-choices");
    for(const s of stories) list.append(button(s.title,()=>storyPlayer(page,s,{back:{label:"Back to "+place.title,fn:home},onEnd:()=>globalThis.practiceEvents?.emit("story-ended",{id:s.id,group:s.group})}),"lesson-entry"));
    page.append(el("h3","Practice here"),list);
    if(place.routine){ const a=dayKit.find(place.routine);
      page.append(button("Add “"+a.label+"” to My day",()=>{ dayWorkspace.addToDay(a.id); announce(a.label+" is on your day."); },"place-routine")); }
    page.append(button("Back to Main Street",()=>{ dialog.close(); openMainStreet(); }));
  }
  home();
}
playCorner.register({id:"main-street",label:"Main Street",icon:"town",tone:"sun",open:openMainStreet});
