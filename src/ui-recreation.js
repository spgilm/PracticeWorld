/**
 * ui-recreation.js — Illustrated recreational activities and preference panel. Audio playback is explicitly requested, local and cancellable; movement effects respect reduced motion.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Original vector artwork and untimed recreation controls. No external image or audio requests.
const recreationTitles={transit:"Town bus",golf:"Miniature golf",fishing:"Lakeside fishing",music:"Music studio",photo:"Photography walk",wardrobe:"Wardrobe",gallery:"Artwork gallery"};
function recreationArt(kind){
 if(["cafe-interior","apartment","transit"].includes(kind))return placeArt.draw(kind,"recreation-art");
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 320 160");svg.setAttribute("aria-hidden","true");svg.classList.add("recreation-art");
 const base='<rect width="320" height="160" rx="12" fill="#dce9e8"/><rect y="97" width="320" height="63" fill="#a8c49e"/>';
 const arts={
 golf:'<ellipse cx="160" cy="105" rx="142" ry="47" fill="#5e9569"/><path d="M38 115Q118 45 255 101" stroke="#b9d59f" stroke-width="30" fill="none"/><ellipse cx="260" cy="101" rx="10" ry="5" fill="#263c34"/><path d="M260 100V39L292 50L260 64" fill="#e7b85b" stroke="#38594f" stroke-width="2"/>',
 fishing:'<path d="M0 88Q150 70 320 90V160H0Z" fill="#649fb1"/><path d="M20 112H94M115 134H190M232 108H300" stroke="#d3edf0" stroke-width="3" stroke-linecap="round"/><path d="M0 90H85V105H0Z" fill="#8e6c4e"/><path d="M42 86Q115 5 170 94" stroke="#594b39" stroke-width="4" fill="none"/><path d="M170 94V115" stroke="#394e53"/><circle cx="170" cy="115" r="5" fill="#f3b565"/><path d="M226 132q18 -13 37 0q-19 13 -37 0l-11 8v-16z" fill="#e4cf95"/>',
 music:'<rect x="38" y="38" width="244" height="90" rx="10" fill="#334a50"/>'+Array.from({length:8},(_,i)=>'<rect x="'+(47+i*28)+'" y="48" width="25" height="69" rx="3" fill="#fff9ed"/>').join("")+'<path d="M75 48H89V86H75ZM131 48H145V86H131ZM159 48H173V86H159ZM215 48H229V86H215Z" fill="#34434d"/>',
 photo:'<circle cx="252" cy="34" r="19" fill="#f3d28a"/><path d="M0 115L70 43L137 112L217 52L320 123V160H0Z" fill="#75998c"/><path d="M0 140Q130 100 320 140V160H0Z" fill="#668ba0"/><rect x="112" y="75" width="96" height="63" rx="9" fill="#354b53"/><circle cx="160" cy="106" r="23" fill="#b9dfe5" stroke="#e8e3d3" stroke-width="5"/>',
 wardrobe:'<rect x="50" y="16" width="220" height="128" rx="8" fill="#bd9b78"/><path d="M68 36H252" stroke="#fff4d8" stroke-width="5"/><path d="M105 45l-26 18 13 22 13-8v50h45V77l13 8 13-22-26-18q-22 15-45 0" fill="#397e78"/><path d="M188 46l-17 15 11 19 8-4v51h44V76l8 4 11-19-19-15q-20 14-46 0" fill="#80658d"/>',
 gallery:'<rect x="15" y="14" width="290" height="112" fill="#eee2ce"/><rect x="38" y="30" width="100" height="71" fill="#faf3df" stroke="#89765d" stroke-width="6"/><path d="M47 89L75 51L99 72L128 48V91Z" fill="#638b78"/><rect x="173" y="30" width="100" height="71" fill="#f9e7be" stroke="#89765d" stroke-width="6"/><circle cx="223" cy="65" r="26" fill="#a57b99"/>',
 pet:'<rect x="20" y="102" width="280" height="38" rx="17" fill="#c7a78b"/><ellipse cx="160" cy="109" rx="53" ry="32" fill="#ae8669"/><circle cx="124" cy="68" r="32" fill="#c49d7c"/><path d="M96 53L95 24L117 42M131 41L152 25L151 58" fill="#ae8669"/><circle cx="115" cy="66" r="3" fill="#36433e"/><circle cx="136" cy="66" r="3" fill="#36433e"/><path d="M123 75l4 3 4-3" stroke="#36433e" fill="none"/><path d="M207 104Q260 87 240 56" stroke="#ae8669" stroke-width="12" fill="none" stroke-linecap="round"/>',
 dog:'<rect x="20" y="112" width="280" height="30" rx="15" fill="#c7a78b"/><ellipse cx="172" cy="100" rx="62" ry="30" fill="#b5936c"/><circle cx="108" cy="68" r="30" fill="#cda97e"/><ellipse cx="86" cy="72" rx="13" ry="29" fill="#81634d"/><ellipse cx="132" cy="73" rx="12" ry="25" fill="#81634d"/><ellipse cx="105" cy="86" rx="20" ry="13" fill="#eedac0"/><circle cx="98" cy="65" r="3" fill="#233b35"/><circle cx="119" cy="65" r="3" fill="#233b35"/><ellipse cx="105" cy="79" rx="7" ry="4" fill="#233b35"/><path d="M227 90Q272 80 260 49" stroke="#b5936c" stroke-width="12" stroke-linecap="round" fill="none"/>',
 rabbit:'<ellipse cx="169" cy="113" rx="58" ry="32" fill="#c6c2b4"/><circle cx="119" cy="86" r="28" fill="#ded8c8"/><ellipse cx="106" cy="43" rx="12" ry="35" fill="#ded8c8"/><ellipse cx="130" cy="43" rx="12" ry="35" fill="#ded8c8"/><ellipse cx="106" cy="42" rx="5" ry="24" fill="#d8a7a7"/><ellipse cx="130" cy="42" rx="5" ry="24" fill="#d8a7a7"/><circle cx="110" cy="83" r="3" fill="#303c39"/><circle cx="130" cy="83" r="3" fill="#303c39"/><circle cx="120" cy="94" r="4" fill="#b57e82"/><circle cx="224" cy="102" r="15" fill="#f1ede0"/>',
 };svg.innerHTML=base+(arts[kind]||arts.photo);return svg;
}
let toneContext=null,toneNodes=[],toneGeneration=0;
function stopRecreationTone(){toneGeneration++;for(const n of toneNodes){try{n.stop();}catch{}}toneNodes=[];}
function playRecreationNotes(notes){
 stopRecreationTone();if(!notes.length)return;const owner=toneGeneration;
 try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;toneContext=toneContext||new AC();
 const run=()=>{if(owner!==toneGeneration||toneContext.state!=="running")return;const f={C:261.63,D:293.66,E:329.63,G:392,A:440};notes.forEach((note,i)=>{const o=toneContext.createOscillator(),g=toneContext.createGain(),t=toneContext.currentTime+i*.24;o.frequency.value=f[note];g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.20);o.connect(g).connect(toneContext.destination);toneNodes.push(o);o.onended=()=>{o.disconnect();g.disconnect();toneNodes=toneNodes.filter(n=>n!==o);};o.start(t);o.stop(t+.21);});};
 if(toneContext.state==="running")run();else Promise.resolve(toneContext.resume()).then(run,()=>{});
 }catch{announce("Music audio is unavailable. You can still arrange notes.");}
}
function openRecreation(id){if(!Object.hasOwn(recreationTitles,id))return;recRoom=id;recPaused=false;mode="recreation";render();focusTitle();}
function renderRecreation(){
 const p=panel(recreationTitles[recRoom]),back=()=>{recPaused=false;if(recRoom==="transit")rec=recreation.transition(rec,{type:"leave"});returnFromVenue();},act=(type,id,extra={})=>{rec=recreation.transition(rec,{type,id,...extra});if(type==="accessory")syncAvatar(avatarKit.update(avatarProfile,"accessory",id));render();focusTitle();if(!reduceMotion&&!matchMedia("(prefers-reduced-motion: reduce)").matches){if(type==="putt")screen.querySelector(".golf-ball")?.animate([{transform:"scale(.75)"},{transform:"scale(1)"}],{duration:230});if(type==="advance")screen.querySelector(".recreation-art")?.animate([{opacity:.7},{opacity:1}],{duration:250});}};
 if(recPaused){p.append(el("p","Take as much time as you need."),button("Resume recreation",()=>{recPaused=false;render();focusTitle();},"primary"),button("Return to town",back));return;}
 const scene=el("section",undefined,"recreation-scene");scene.append(recreationArt(recRoom));const board=el("div",undefined,"grid");const add=(label,fn,pressed)=>{const b=button(label,fn,"primary");b.dataset.scan="true";if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));board.append(b);return b;};
 if(recRoom==="transit"){scene.append(el("p","Current stop: "+recreation.stops[rec.stop]),el("p","Destination: "+(rec.destination||"Not selected")));for(const id of recreation.stops)add("Choose "+id,()=>act("destination",id),rec.destination===id).disabled=rec.riding;add("Board bus",()=>act("board")).disabled=rec.riding||!rec.destination||rec.destination===recreation.stops[rec.stop];add("Next stop",()=>act("advance")).disabled=!rec.riding;add("Leave bus",()=>act("leave"));if(!rec.riding&&rec.destination===recreation.stops[rec.stop]){const stop=recreation.stops[rec.stop];add("Visit "+stop,()=>{rec=recreation.transition(rec,{type:"leave"});if(X.current(exploration).id==="bus"){exploration=X.move(exploration,"street");spatial=null;sceneSelection=null;}if(stop==="Garden")openPersonal("garden");else if(stop==="Lakeside")openRecreation("fishing");else if(stop==="Arts center")openPersonal("studio");else back();});}if(rec.access.help)p.append(el("p","Choose a destination, board, then move one stop at a time."));}
 if(recRoom==="golf"){const track=el("div",undefined,"golf-track");for(let i=0;i<7;i++)track.append(el("span",i===rec.golf?"●":i===6?"⚑":"·",i===rec.golf?"golf-ball":undefined));scene.append(track,el("p",rec.golf===6?"Ball reached the hole.":"Ball position: "+rec.golf+" of 6"));for(const id of ["short","medium","long"])add(id+" putt",()=>act("putt",id)).disabled=rec.golf===6;add("Reset course",()=>act("resetGolf"));if(rec.access.help)p.append(el("p","A longer putt moves the ball farther. Try any distance."));}
 if(recRoom==="fishing"){scene.append(el("p",rec.cast?"Line in the water.":"Line is out of the water."),el("p","Fictional fish collection: "+(rec.fish.join(", ")||"Empty")));add("Cast line",()=>act("cast")).disabled=rec.cast;add("Reel in",()=>act("reel")).disabled=!rec.cast;add("Bring line back without catching",()=>act("release")).disabled=!rec.cast;}
 if(recRoom==="music"){if(downtownReturn&&townWalk.invitation==="join"){scene.append(characterIllustration("Morgan","waiting"),el("p","Morgan: We can make a melody together, or you can play on your own."));add("Add Morgan’s three notes",()=>{for(const id of ["C","E","G"])rec=recreation.transition(rec,{type:"note",id});render();focusTitle();});add("Play on my own",()=>{townWalk=downtown.transition(townWalk,{type:"invite",id:null});render();focusTitle();});}scene.append(el("p","Your melody: "+(rec.music.join(" · ")||"Empty")));for(const id of recreation.notes)add("Add note "+id,()=>act("note",id));const play=add("Play my melody",()=>playRecreationNotes(rec.music));play.dataset.explicitAudio="true";play.disabled=!rec.music.length;add("Stop melody",stopRecreationTone);add("Clear melody",()=>act("clearMusic"));}
 if(recRoom==="photo"){scene.append(el("p","Fictional scenery collection: "+(rec.photos.join(", ")||"Empty")));for(const id of recreation.views){if(rec.photos.includes(id)){const card=el("div",undefined,"memory-card");card.append(recreationArt(({"Town square":"photo",Lakeside:"fishing",Garden:"golf","Arts center":"gallery"})[id]),el("p",id));scene.append(card);}add(rec.photos.includes(id)?"Remove photo of "+id:"Take illustrated photo of "+id,()=>act(rec.photos.includes(id)?"removePhoto":"photo",id));}}
 if(recRoom==="wardrobe"){add("Customize my avatar",openAvatarEditor);scene.append(characterIllustration("Player","waiting",personal.outfit),el("p","Accessory: "+rec.accessory));for(const id of personalWorld.outfits)add(id+" outfit",()=>{personal=personalWorld.transition(personal,{type:"outfit",id});syncAvatar(avatarKit.update(avatarProfile,"outfit",id));render();focusTitle();},personal.outfit===id);for(const id of ["none","hat","scarf","bag","headphones"])add("Accessory: "+id,()=>act("accessory",id),rec.accessory===id);}
 if(recRoom==="gallery"){for(const [i,tiles] of rec.art.entries()){const frame=el("div",undefined,"gallery-frame");frame.setAttribute("aria-label","Artwork "+(i+1));tiles.forEach(c=>frame.append(el("span",undefined,"paint-"+c)));scene.append(frame);add("Remove artwork "+(i+1),()=>act("removeArt",null,{index:i}));}if(!rec.art.length)scene.append(el("p","Save a painting from the creative studio to display it here."));}
 p.append(scene,board,...manualScanControls(board),button("Take a break",()=>{recPaused=true;render();focusTitle();}),button("Return to town",back),guidance("Fictional play only. No timer or required response."));
}
function applyPlayPreferences(){document.body.classList.toggle("simple-play",rec.access.density==="simple");document.body.classList.toggle("high-contrast-play",rec.access.contrast);document.body.classList.toggle("no-play-motion",!rec.access.motion);reduceMotion=!rec.access.motion||matchMedia("(prefers-reduced-motion: reduce)").matches;}
function installPlayPreferences(){
 const nav=document.querySelector('nav[aria-label="Practice modes"]'),root=el("dialog",undefined,"shared-aac");root.id="play-preferences";root.setAttribute("aria-label","Play preferences");
 const toggle=button("Play preferences",()=>{if(root.open){root.close();}else{show();root.showModal();toggle.setAttribute("aria-expanded","true");root.querySelector("h2").focus();}});toggle.dataset.secondaryScan="true";toggle.setAttribute("aria-controls",root.id);toggle.setAttribute("aria-expanded","false");
 // A native dialog closes on Escape too, so centralize the shared cleanup here instead of duplicating it at every close path.
 root.addEventListener("close",()=>{toggle.setAttribute("aria-expanded","false");restoreDialogFocus(root,toggle);});
 nav.append(toggle);nav.after(root);
 function show(){
  const h=el("h2","Play preferences");h.tabIndex=-1;const header=el("div",undefined,"audio-tools-header");header.append(h,dialogExit(root,"Close preferences"));
  root.replaceChildren(header);
  const reading=el("fieldset");
  reading.append(el("legend","Reading and touch"));
  for(const [key,label] of [["text-first","Fewer pictures"],["roomy","More space between words and lines"],["wide-controls","One column for activity choices"]]){
    const row=el("label",label),box=el("input");
    box.type="checkbox";
    box.checked=document.body.classList.contains(key);
    box.onchange=()=>practiceDisplay.setOption(key,box.checked);
    row.prepend(box);
    reading.append(row);
  }
  const display=el("fieldset");
  display.append(el("legend","Visuals and play"));
  root.append(reading,display);
  for(const [key,label] of [["motion","Allow motion"],["help","Show recreation hints"],["contrast","Plain game boards"]]){const l=el("label",label),input=el("input");input.type="checkbox";input.checked=rec.access[key];input.addEventListener("change",()=>{rec=recreation.transition(rec,{type:"access",key,value:input.checked});applyPlayPreferences();if(mode!=="home"){render();}input.focus();});l.prepend(input);display.append(l);}
  const b=button(rec.access.density==="simple"?"Show full scenery":"Simplify scenery",()=>{rec=recreation.transition(rec,{type:"access",key:"density",value:rec.access.density==="simple"?"full":"simple"});applyPlayPreferences();show();root.querySelector(".play-density-toggle").focus();});
  b.classList.add("play-density-toggle");root.append(b);
  const saves=el("fieldset");saves.append(el("legend","Saved things and offline"),button("Back up or move my data",()=>{root.close();openBackup();}),button("Use without internet",()=>{root.close();openOffline();}));
  if(practiceInstallPrompt)saves.append(button("Install PracticeWorld as an app",async()=>{const prompt=practiceInstallPrompt;practiceInstallPrompt=null;prompt.prompt();await prompt.userChoice.catch(()=>{});show();}));
  saves.append(el("p","After your first visit, PracticeWorld also opens without internet.","vs-note"));root.append(saves);
  const looks=el("fieldset");looks.append(el("legend","Look and feel"));
  const themeLabel=el("label","Theme","vs-field"),themeBox=el("select");themeBox.id="practice-theme";
  for(const [key,name] of practiceDisplay.themes){const o=el("option",name);o.value=key;themeBox.append(o);}
  themeBox.value=practiceDisplay.get().theme;themeBox.addEventListener("change",()=>practiceDisplay.setTheme(themeBox.value));themeLabel.append(themeBox);looks.append(themeLabel);
  for(const [key,label] of practiceDisplay.toggles){const row=el("label",label),box=el("input");box.type="checkbox";box.checked=practiceDisplay.get().on.includes(key);box.onchange=()=>practiceDisplay.setOption(key,box.checked);row.prepend(box);looks.append(row);}
  root.append(looks);
  // Settings added by individual features (Gus, sounds, celebrations, sky…).
  const extras=practiceSettings.list();
  if(extras.length){
   // Features can name a group; everything else goes under Fun and extras.
   const groups=new Map();
   const groupFor=name=>{if(!groups.has(name)){const set=el("fieldset",undefined,name?"setting-group":"fun-extras");set.append(el("legend",name||"Fun and extras"));groups.set(name,set);}return groups.get(name);};
   for(const item of extras.filter(x=>!(x.lockable&&practiceDisplay.isLocked()))){
    const fun=groupFor(item.group||"");
    if(item.type==="toggle"){const row=el("label",item.label),box=el("input");box.type="checkbox";box.id="setting-"+item.id;box.checked=!!item.get();box.onchange=()=>item.set(box.checked);row.prepend(box);fun.append(row);}
    else if(item.type==="select"){const row=el("label",item.label,"vs-field"),box=el("select");box.id="setting-"+item.id;for(const [v,l] of item.options){const o=el("option",l);o.value=v;box.append(o);}box.value=item.get();box.onchange=()=>item.set(box.value);row.append(box);fun.append(row);}
    else if(item.type==="action"){const b=button(item.label,()=>{root.close();item.run();});b.dataset.setting=item.id;fun.append(b);}
   }
   for(const name of [...groups.keys()].sort((a,b)=>!a-!b))root.append(groups.get(name));
  }
  const setup=el("fieldset",undefined,"setup-lock");setup.append(el("legend","Supporter setup"));
  const lockNote=el("p",undefined,"vs-note");lockNote.setAttribute("role","status");
  if(practiceDisplay.isLocked()){
   lockNote.textContent="Setup is locked. Changing My day and other setup tools are hidden.";
   const unlock=button("Hold to unlock setup",()=>{},"setup-unlock");let timer=null;
   const startHold=()=>{if(timer)return;unlock.classList.add("is-holding");lockNote.textContent="Keep holding…";timer=setTimeout(()=>{timer=null;practiceDisplay.setLocked(false);show();root.querySelector("h2")?.focus();announce("Setup unlocked.");},3000);};
   const stopHold=()=>{if(!timer)return;clearTimeout(timer);timer=null;unlock.classList.remove("is-holding");lockNote.textContent="Hold the button for 3 seconds to unlock.";};
   unlock.addEventListener("pointerdown",startHold);unlock.addEventListener("pointerup",stopHold);unlock.addEventListener("pointerleave",stopHold);
   unlock.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();startHold();}});unlock.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")stopHold();});
   setup.append(unlock,lockNote);
  }else{
   lockNote.textContent="A supporter can lock setup so My day and other settings aren’t changed by accident. Unlock by holding a button for 3 seconds.";
   setup.append(button("Lock setup",()=>{practiceDisplay.setLocked(true);show();root.querySelector(".setup-lock button")?.focus();}),lockNote);
  }
  root.append(setup);
 }
}

/** A voluntary visual break. Leave the underlying activity and drafts intact. */
function openQuietSpace(){
  stopSpeech();
  stopRecreationTone();
  const room=dayWorkspace.open("Quiet space");
  room.classList.add("quiet-space");
  const art=worldSticker("calm");
  const message=el("p","Take your time. Come back when you are ready.");
  const talk=button("Use communication tools",()=>document.getElementById("shared-aac-toggle").click());
  const plain=button("Hide picture",()=>{
    art.toggleAttribute("hidden");
    plain.textContent=art.hasAttribute("hidden")?"Show picture":"Hide picture";
  });
  room.append(art,message,button("Return to activity",()=>room.close(),"primary"),talk,plain);
}
