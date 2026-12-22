/** ui-chapters.js — A shared story player, plus Story chapters, Town events, the vet visit and the
 * Photo album screens. Stories use the same engine and the same look as work and community practice. */

/** Plays one engine story inside `page`. opts: {recall(node, path) -> line|null, onEnd(state), back:{label,fn}} */
function storyPlayer(page,story,opts={}) {
  const E=practiceEngine;
  function play(path) {
    stopSpeech();
    const state=path.at(-1), node=story.nodes[state.node], last=state.history.at(-1);
    const heading=el("h3",story.title+(node.end?" · Outcome":" · Choice "+path.length));
    heading.tabIndex=-1;
    page.replaceChildren(heading,sceneWithPeople(story.setting,"role-scene",story.cast||[]));
    if(story.card) page.append(el("p",story.card,"practice-card"));
    const remembered=opts.recall?.(node,path);
    if(remembered) page.append(el("p",remembered,"chapter-recall"));
    if(last) page.append(el("p",last.feedback,"lesson-feedback"));
    const shown=readingLevel.nodeText(node,readingLevel.current());
    page.append(el("p",shown,node.end?"lesson-outcome":"lesson-prompt"));
    const audio=el("div",undefined,"day-actions");
    audio.append(button("Read aloud",()=>practiceAudio.readText([remembered,last?.feedback,shown].filter(Boolean).join(" "))),button("Stop reading",stopSpeech));
    page.append(audio);
    if(!node.end) page.append(readingLevel.choiceButtons(node,index=>play([...path,E.select(story,state,index)])));
    const nav=el("div",undefined,"day-actions");
    if(path.length>1) nav.append(button("Go back one step",()=>play(path.slice(0,-1))));
    if(node.end) nav.append(button("Try it again",()=>play([E.begin(story)])));
    if(opts.back) nav.append(button(opts.back.label,opts.back.fn));
    page.append(nav);
    if(node.end) opts.onEnd?.(state,nav);
    heading.focus();
  }
  play([E.begin(story)]);
}

const chapterProgress={
  KEY:"practiceworld.chapters.v1",
  load(){ try { return storyChapters.clean(JSON.parse(localStorage.getItem(this.KEY)||"null")); } catch { return {}; } },
  save(p){ try { localStorage.setItem(this.KEY,JSON.stringify(p)); } catch {} }
};

function openChapters(arcId,chapterIndex) {
  const dialog=dayWorkspace.open("Story chapters");
  dialog.classList.add("lessons","story-chapters");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  dialog.append(page);
  function list(focusArc) {
    const progress=chapterProgress.load();
    page.replaceChildren(el("p","Stories in parts, with the same people each time. Later chapters remember what you chose before.","vs-note"));
    for(const arc of storyChapters.arcs) {
      const box=el("section",undefined,"chapter-arc");
      const h=el("h3",arc.title); h.tabIndex=-1; h.dataset.arc=arc.id;
      const done=progress[arc.id]?.done||[];
      box.append(h,sceneWithPeople(arc.setting,"chapter-scene",arc.cast),el("p",arc.blurb),el("p",done.length+" of "+arc.chapters.length+" chapters finished.","vs-note"));
      const ol=el("ol",undefined,"chapter-list");
      arc.chapters.forEach((ch,i)=>{
        const li=el("li"), open=storyChapters.isOpen(progress,arc.id,i);
        if(open) li.append(button((i+1)+". "+ch.title+(done.includes(ch.id)?" · Finished":""),()=>play(arc,i),"lesson-entry"));
        else li.append(el("span",(i+1)+". "+ch.title+" · Opens after chapter "+i,"chapter-locked"));
        ol.append(li);
      });
      box.append(ol);
      page.append(box);
    }
    (focusArc?page.querySelector('[data-arc="'+focusArc+'"]'):page.querySelector("h3"))?.focus();
  }
  function play(arc,index) {
    const chapter=arc.chapters[index], before=chapterProgress.load()[arc.id]?.flags||{};
    storyPlayer(page,chapter,{
      recall:(node,path)=>path.length===1?storyChapters.recall(node,before):null,
      back:{label:"Back to chapters",fn:()=>list(arc.id)},
      onEnd:(state,nav)=>{
        const flags=storyChapters.flagsFrom(chapter,state.history);
        chapterProgress.save(storyChapters.finish(chapterProgress.load(),arc.id,chapter.id,flags));
        globalThis.practiceEvents?.emit("chapter-done",{id:chapter.id,group:arc.id});
        if(index+1<arc.chapters.length) nav.prepend(button("Next chapter: "+arc.chapters[index+1].title,()=>play(arc,index+1),"vs-primary"));
        else nav.prepend(el("p","You finished "+arc.title+"!","chapter-finale"));
      }});
  }
  const arc=arcId&&storyChapters.arcOf(arcId);
  if(arc && Number.isInteger(chapterIndex) && storyChapters.isOpen(chapterProgress.load(),arc.id,chapterIndex)) play(arc,chapterIndex); else list();
}

function openTownEvent(eventId) {
  const T=townEvents, event=T.find(eventId)||T.eventFor(new Date());
  globalThis.practiceEvents?.emit("event-joined",{id:event.id});
  const dialog=dayWorkspace.open(event.title);
  dialog.classList.add("lessons","town-event");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div");
  dialog.append(page);
  function home() {
    page.replaceChildren(sceneWithPeople(event.setting,"role-scene",event.cast),el("p",event.blurb,"event-blurb"));
    const pick=el("div",undefined,"lesson-choices");
    for(const s of event.stories) pick.append(button(s.title,()=>storyPlayer(page,s,{back:{label:"Back to "+event.title,fn:home},onEnd:()=>globalThis.practiceEvents?.emit("story-ended",{id:s.id,group:"town"})}),"lesson-entry"));
    page.append(el("h3","Things to do"),pick);
    const past=T.recent(new Date()).filter(r=>r.event.id!==event.id);
    if(past.length){
      const box=el("details",undefined,"past-events"); box.append(el("summary","Past events"));
      const ul=el("ul");
      for(const r of past){ const li=el("li"); li.append(button(r.event.title+(r.weeksAgo?" · "+r.weeksAgo+" week"+(r.weeksAgo>1?"s":"")+" ago":""),()=>{ dialog.close(); openTownEvent(r.event.id); })); ul.append(li); }
      box.append(ul); page.append(box);
    }
  }
  home();
}
/** "This week in town" banner for Home. */
function townEventBanner() {
  const event=townEvents.eventFor(new Date());
  const box=el("section",undefined,"town-event-banner");
  box.dataset.catalog="town-event";
  box.setAttribute("aria-label","This week in town");
  const text=el("div");
  text.append(el("p","This week in town","event-kicker"),el("strong",event.title),el("p",event.blurb,"event-blurb"));
  const go=button("Go to the "+event.title.toLowerCase(),()=>openTownEvent(event.id),"vs-primary town-event-go");
  go.dataset.secondaryScan="true";
  box.append(pictureTiles.figure([event.setting,"Gus/wave"],{wide:true,phase:event.id==="lights"?"evening":"day"}),text,go);
  return box;
}

function openVetVisit() {
  const dialog=dayWorkspace.open("Vet visit");
  dialog.classList.add("lessons","vet-visit");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div"); dialog.append(page);
  storyPlayer(page,petCare.vetVisit,{onEnd:()=>globalThis.practiceEvents?.emit("story-ended",{id:petCare.vetVisit.id,group:"town"})});
}

function openPhotoAlbum() {
  const dialog=dayWorkspace.open("Photo album");
  dialog.classList.add("lessons","photo-album");
  const photos=photoAlbum.load();
  if(!photos.length){ dialog.append(el("p","No photos yet. Go to a town event, finish a story chapter or visit a place, and a photo is saved here.","vs-note")); return; }
  const PER=6; let page=0;
  const shelf=el("div",undefined,"album-page"), nav=el("div",undefined,"day-actions"), where=el("p",undefined,"vs-note");
  where.setAttribute("aria-live","polite");
  dialog.append(where,shelf,nav);
  function show() {
    const pages=Math.ceil(photos.length/PER), slice=photos.slice(page*PER,page*PER+PER);
    where.textContent="Page "+(page+1)+" of "+pages+" · "+photos.length+" photo"+(photos.length>1?"s":"");
    shelf.replaceChildren(...slice.map(photoCard));
    const prev=button("Previous page",()=>{ page--; show(); }), next=button("Next page",()=>{ page++; show(); });
    prev.disabled=page===0; next.disabled=page>=pages-1;
    nav.replaceChildren(prev,next,button("Read captions aloud",()=>practiceAudio.readText(slice.map(p=>p.caption).join(". "))),
      button("Print this page",()=>printSheet("Photo album",[...shelf.cloneNode(true).children])));
  }
  show();
}
function photoCard(photo) {
  const fig=el("figure",undefined,"album-photo");
  const art=sceneWithPeople(photo.setting,"album-scene",photo.cast);
  fig.append(art,el("figcaption",photo.caption+" · "+photoAlbum.when(photo.date)));
  return fig;
}

playCorner.register({id:"chapters",label:"Story chapters",icon:"book",tone:"sky",open:()=>openChapters()});
playCorner.register({id:"event",label:"This week's town event",icon:"town",tone:"rose",open:()=>openTownEvent()});
playCorner.register({id:"album",label:"Photo album",icon:"heart",tone:"mint",open:openPhotoAlbum});
