"use strict";
const E=globalThis.practiceEngine, screen=document.getElementById("screen"), status=document.getElementById("announcement");
let mode="home",scenario=null,state=null,context=null,tokens=[],typed="",response="",paused=false;
let kitchen=null,daily=null,skillReturn=false,skillCache={},roomGame=null,sceneSelection=null;const Y=globalThis.dailyKit,I=globalThis.dailyArt;const J=globalThis.kitchenKit;const G=globalThis.roomPlay,C=globalThis.contextPlay,V=globalThis.visualKit,D=globalThis.scenePlay;
let exploration=null,spatial=null,spatialEnabled=false,lifeCategory="all",reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const X=globalThis.exploreKit,S=globalThis.spatialKit;
let life=null,lifeMethod="choice"; const L=globalThis.lifeSim;
let activity=null,activityGroup="all",activitySymbols=true; const A=globalThis.activityKit;
let grocery=null,customWords=[],scanIndex=-1; const K=globalThis.workplaceKit; let W=K.world("grocery");
function guidance(value){return el("p",value,"optional-guidance");}
function el(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x;}
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);V.decorate(b,V.actionIcon(label));return b;}
function panel(title){globalThis.practiceAudio?.stop();screen.querySelectorAll(".room-sprite").forEach(n=>n.getAnimations?.().forEach(a=>a.cancel()));screen.replaceChildren();const p=el("div",undefined,"panel"),h=el("h2",title);h.id="screen-title";h.tabIndex=-1;p.append(h);screen.append(p);return p;}
function focusTitle(){document.getElementById("screen-title").focus();if(!(paused||life?.paused||exploration?.paused||activity?.paused||grocery?.paused||kitchen?.paused||daily?.paused))globalThis.practiceAudio?.readFocus();}
function announce(t){status.textContent=t;if(!(paused||life?.paused||exploration?.paused||activity?.paused||grocery?.paused||kitchen?.paused||daily?.paused))globalThis.practiceAudio?.readStatus(t);}
function stopSpeech(){globalThis.practiceAudio?.stop();if("speechSynthesis" in window)window.speechSynthesis.cancel();}
function home(){stopSpeech();kitchen=null;daily=null;skillReturn=false;skillCache={};grocery=null;activity=null;life=null;exploration=null;roomGame=null;sceneSelection=null;spatial=null;spatialEnabled=false;document.body.classList.remove("game-view");customWords=[];scanIndex=-1;mode="home";paused=false;tokens=[];typed="";response="";scenario=null;state=null;context=null;const p=panel("Choose a practice experience");p.append(el("h3","Explore a virtual world"));const exploreChoices=el("div",undefined,"grid visual-launcher");for(const [role,label] of [["learner","Explore the student town"],["staff","Explore the staff residence"]]){const b=button(label,()=>{exploration=X.start(role,Math.floor(Math.random()*4294967296));roomGame=G.start(role);mode="explore";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="learner"?"town":"residence"));exploreChoices.append(b);}p.append(exploreChoices,el("h3","Everyday life skills"));const kitchenCards=el("div",undefined,"grid visual-launcher");for(const r of J.recipes){const b=button(r.name,()=>{kitchen=J.start(r.id);mode="kitchen";render();focusTitle();},"primary visual-mode");b.prepend(el("span",r.symbol,"kitchen-launch-icon"));b.firstChild.setAttribute("aria-hidden","true");kitchenCards.append(b);}p.append(kitchenCards);const dailyCards=el("div",undefined,"grid visual-launcher");for(const d of Y.defs)dailyCards.append(skillCard(d.title,d.art,()=>openDaily(d.id,false)));p.append(dailyCards,el("h3","Dynamic simulations"));const roles=el("div",undefined,"grid visual-launcher secondary-launcher");for(const [role,place,label] of [["staff","home","Staff simulator · support at home"],["learner","work","Student life · workplace"],["learner","community","Student life · community"],["learner","daily","Student life · everyday living"]]){const b=button(label,()=>{life=L.start(role,place,Math.floor(Math.random()*4294967296));lifeMethod="choice";lifeCategory="all";tokens=[];typed="";customWords=[];mode="life";render();focusTitle();},"primary visual-mode");b.prepend(V.art(role==="staff"?"residence":place));roles.append(b);}p.append(roles,el("h3","DSP Academy"));const g=el("div",undefined,"grid");for(const s of [...scenarios,K.partner]){const b=button(s.title,()=>{scenario=s;state=E.begin(s);mode="dsp";render();focusTitle();});b.append(el("small",s.tag));g.append(b);}p.append(g,el("h3","Interactive Workplace"));
const worlds=el("div",undefined,"grid");for(const id of Object.keys(K.definitions)){const label=id==="grocery"?"Explore the grocery store":id==="cafe"?"Explore the café":"Explore the library";worlds.append(button(label,()=>{W=K.world(id);mode="grocery";grocery=W.start();tokens=[];typed="";customWords=[];render();focusTitle();},"primary"));}p.append(worlds,el("h3","Hands-on practice"));const activitiesGrid=el("div",undefined,"grid");for(const d of A.activities){const b=button(d.title,()=>{activity=A.start(d.id);activityGroup="all";activitySymbols=true;tokens=[];typed="";customWords=[];mode="activity";render();focusTitle();},"primary");b.append(el("small",d.tag));activitiesGrid.append(b);}p.append(activitiesGrid);
try{if(K.load(localStorage))p.append(button("Restore saved practice",()=>{try{const saved=K.load(localStorage);if(!saved)return;W=K.world(saved.id);grocery=saved.state;mode="grocery";render();focusTitle();}catch{announce("Saved practice is unavailable or invalid.");}}));}catch{p.append(el("p","Saved practice is unavailable or invalid."));}
p.append(button("Delete saved practice",()=>{try{K.forget(localStorage);home();focusTitle();announce("Saved practice deleted.");}catch{announce("Browser storage is unavailable.");}}),el("h3","Workplace Communication Lab"),el("p","Use a practice board or your own words to communicate with fictional people."));const w=el("div",undefined,"grid");for(const c of contexts)w.append(button(c.title,()=>{context=c;mode="aac";tokens=[];typed="";response=c.prompt;render();focusTitle();}));p.append(w);announce("");}
function render(){scanIndex=-1;if(mode==="daily"){renderDaily();return;}if(mode==="kitchen"){renderKitchen();return;}if(mode==="explore"){renderExplore();return;}if(mode==="life"){renderLife();return;}if(mode==="activity"){renderActivity();return;}if(mode==="grocery"){renderGrocery();return;}if(paused){const p=panel("Practice paused");p.append(el("p",response||"Take as much time as you need. No response is required."),button("Resume when ready",()=>{paused=false;render();focusTitle();},"primary"),button("End practice",()=>{home();focusTitle();}));return;}if(mode==="home"){home();return;}if(mode==="dsp"){const n=scenario.nodes[state.node],p=panel(scenario.title);p.append(el("p",n.text));if(state.history.length)p.append(el("p",state.history.at(-1).feedback,"reply"));if(n.end){const list=el("ol");for(const h of state.history)list.append(el("li",h.label+" — "+h.feedback));p.append(el("h3","Optional reflection"),list,button("Replay",()=>{state=E.begin(scenario);render();focusTitle();}),button("Choose another scenario",()=>{home();focusTitle();}));}else{const g=el("div",undefined,"grid");n.choices.forEach((c,i)=>g.append(button(c.label,()=>{state=E.select(scenario,state,i);render();focusTitle();})));p.append(g);}return;}
const p=panel(context.title+" · Communication Lab");p.append(el("h3",context.speaker),el("p",response,"reply"),el("p","Choose words, type your own message, or pause. No communication is graded."));
const msg=el("p",tokens.join(" ")||"Your message is empty.","message");msg.setAttribute("aria-live","polite");p.append(msg);const board=el("div",undefined,"board");
for(const word of words)board.append(button(word,()=>{try{tokens=E.compose(tokens,word);msg.textContent=tokens.join(" ");sync();}catch{announce("Message board is full. You can send, undo or clear.");}}));p.append(board);
const label=el("label","Your own words (optional)");label.htmlFor="typed";const field=el("textarea");field.id="typed";field.rows=2;field.maxLength=300;field.value=typed;field.addEventListener("input",()=>{typed=field.value;sync();});p.append(label,field);
const full=()=>[tokens.join(" "),typed.trim()].filter(Boolean).join(" ");
const actions=el("div",undefined,"actions");
const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);msg.textContent=tokens.join(" ")||"Your message is empty.";sync();});
const clear=button("Clear",()=>{tokens=[];typed="";field.value="";msg.textContent="Your message is empty.";sync();});
const send=button("Communicate",()=>{try{const next=E.reply(full());response=next.text;tokens=[];typed="";paused=next.paused;render();focusTitle();announce(response);}catch{announce("Please shorten the message.");}},"primary");
const speak=button("Speak message",()=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();globalThis.practiceAudio.readText(full());}else announce("Speech is unavailable in this browser.");});
function sync(){undo.disabled=!tokens.length;send.disabled=!full()||full().length>600;speak.disabled=send.disabled;}
actions.append(undo,clear,speak,send);p.append(actions);sync();
}
document.getElementById("home").addEventListener("click",()=>{home();focusTitle();});
document.getElementById("pause").addEventListener("click",()=>{if(mode==="daily"){daily=Y.transition(daily,{type:"pause"});render();focusTitle();return;}if(mode==="kitchen"){kitchen=J.transition(kitchen,{type:"pause"});render();focusTitle();return;}if(mode==="home"){announce("Choose a scenario whenever you're ready.");return;}if(mode==="explore"){exploration=X.pause(exploration);render();focusTitle();return;}if(mode==="life"){life=L.pause(life);if("speechSynthesis" in window)window.speechSynthesis.cancel();render();focusTitle();return;}if(mode==="activity"){activity=A.transition(activity,{type:"pause"});if("speechSynthesis" in window)window.speechSynthesis.cancel();render();focusTitle();return;}if(mode==="grocery"){grocery=W.transition(grocery,{type:"pause"});if("speechSynthesis" in window)window.speechSynthesis.cancel();render();focusTitle();return;}paused=true;if(mode==="aac")response="Of course. Take as much time as you need.";if("speechSynthesis" in window)window.speechSynthesis.cancel();render();focusTitle();});
document.getElementById("large").addEventListener("change",e=>document.body.classList.toggle("large",e.target.checked));
function renderGrocery(){
 const p=panel(W.title+(grocery.paused?" · Paused":" · Explore"));
 function act(a){grocery=W.transition(grocery,a);render();focusTitle();announce(grocery.notice);}
 p.append(el("p",grocery.notice,"reply")); const saveButton=()=>button("Save fictional task state",()=>{try{K.save(localStorage,W.id,grocery);announce("Saved task state on this browser. Messages and custom words were not saved.");}catch{announce("Unable to save practice on this browser.");}});
 if(grocery.paused){p.append(saveButton(),button("Resume when ready",()=>act({type:"resume"}),"primary"),button("End practice",()=>{home();focusTitle();}));return;}
 p.append(el("p","Explore any area, choose a task, or communicate. Stocking is optional."),el("p","Saving is optional. Only fictional task and location IDs are saved in this browser, never messages or custom words."),saveButton());
 const map=el("div",undefined,"store-map");
 for(const o of W.objects){const b=button(o.symbol+" "+o.label,()=>act({type:"visit",id:o.id}));const art=el("span",undefined,"area-art art-"+o.id);art.setAttribute("aria-hidden","true");b.prepend(art);b.append(el("small",o.zone));b.setAttribute("aria-pressed",String(grocery.location===o.id));map.append(b);}
 p.append(el("h3",W.id==="grocery"?"Store areas":"Workplace areas"),map,el("h3","At "+W.objects.find(o=>o.id===grocery.location).label));
 const tasks=el("div",undefined,"actions");
 if(grocery.location===W.source)for(const i of W.items){const b=button("Select "+i.label,()=>act({type:"pick",id:i.id}));b.disabled=!!grocery.held||grocery.placed.includes(i.id);tasks.append(b);}
 if(grocery.held){tasks.append(button("Place selected item here",()=>act({type:"place"})),button("Return selected item",()=>act({type:"return"})));}
 p.append(el("p",grocery.held?"Selected: "+W.items.find(i=>i.id===grocery.held).label:"No item selected."),tasks);
 const placed=el("p","On display: "+(grocery.placed.map(id=>W.items.find(i=>i.id===id).label).join(", ")||"Nothing yet."),"muted");p.append(placed,el("h3","People"));
 const people=el("div",undefined,"actions");for(const person of W.people){const b=button(person.label,()=>act({type:"talk",id:person.id}));const portrait=el("span",undefined,"person-art person-"+person.id);portrait.setAttribute("aria-hidden","true");b.prepend(portrait);b.setAttribute("aria-pressed",String(grocery.person===person.id));people.append(b);}p.append(people,el("h3","Communicate with "+W.people.find(x=>x.id===grocery.person).label));
 const message=el("p",tokens.join(" ")||"Your message is empty.","message");message.setAttribute("aria-live","polite");p.append(message);
 const board=el("div",undefined,"board");
 for(const word of [...words,"You misunderstood","That's not what I meant",...customWords]){const b=button(word,()=>{if(tokens.length<24){tokens=[...tokens,word];message.textContent=tokens.join(" ");sync();}else announce("Message board is full.");});b.dataset.scan="true";board.append(b);}p.append(board);
 const label=el("label","Type your own message");label.htmlFor="grocery-message";const field=el("textarea");field.id="grocery-message";field.maxLength=300;field.value=typed;field.addEventListener("input",()=>{typed=field.value;sync();});p.append(label,field);
 const full=()=>[tokens.join(" "),typed.trim()].filter(Boolean).join(" ");
 const actions=el("div",undefined,"actions");
 const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);message.textContent=tokens.join(" ")||"Your message is empty.";sync();});
 const clear=button("Clear message",()=>{tokens=[];typed="";field.value="";message.textContent="Your message is empty.";sync();});
 const send=button("Communicate",()=>{const value=full();if(!value||value.length>600)return;tokens=[];typed="";act({type:"message",message:value});},"primary");
 const speak=button("Speak message",()=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();globalThis.practiceAudio.readText(full());}else announce("Speech is unavailable in this browser.");});
 function sync(){undo.disabled=!tokens.length;send.disabled=!full()||full().length>600;speak.disabled=send.disabled;}
 for(const b of [undo,clear,send,speak])b.dataset.scan="true";actions.append(undo,clear,speak,send);p.append(actions);sync();
 const scan=el("div",undefined,"actions");const available=()=>Array.from(p.querySelectorAll("[data-scan]")).filter(b=>!b.disabled);
 scan.append(button("Next board control",()=>{const list=available();const old=p.querySelector(".scan-target");const current=list.indexOf(old);old?.classList.remove("scan-target");scanIndex=W.stepScan(current,list.length);if(scanIndex>=0){list[scanIndex].classList.add("scan-target");announce("Selected: "+list[scanIndex].textContent);}}),button("Activate selected control",()=>{const target=p.querySelector(".scan-target");if(target&&!target.disabled)target.click();else announce("Choose the next board control first.");}));p.append(el("h3","Manual board scanning"),el("p","Use two controls to move and activate. No automatic timing."),scan);
 const customLabel=el("label","Add a temporary practice word");customLabel.htmlFor="custom-word";const custom=el("input");custom.id="custom-word";custom.maxLength=40;const add=button("Add word",()=>{try{if([...words,"You misunderstood","That's not what I meant"].some(w=>w.toLowerCase()===custom.value.trim().toLowerCase()))throw Error("Word already on board");customWords=W.addWord(customWords,custom.value);render();focusTitle();announce("Word added.");}catch(e){announce(e.message);}});p.append(customLabel,custom,add);
 p.append(button("Take a break",()=>act({type:"pause"})),button("End practice",()=>{home();focusTitle();}));
}
function renderActivity(){
 const d=A.get(activity.id),p=panel(d.title+(activity.paused?" · Paused":""));
 function act(action){activity=A.transition(activity,action);render();focusTitle();announce(activity.notice);}
 p.append(el("p",d.person),el("p",activity.notice,"reply"));
 if(activity.paused){p.append(button("Resume when ready",()=>act({type:"resume"}),"primary"),button("End practice",()=>{home();focusTitle();}));return;}
 p.append(el("p",d.task+". All tasks are optional; you can observe or stop at any point."));
 const scene=el("div",undefined,"activity-scene");
 for(const o of d.objects){
  if(!o.destination){const destination=el("div",undefined,"object-card destination");const icon=el("span",o.symbol,"object-icon");icon.setAttribute("aria-hidden","true");destination.append(icon,el("strong",o.name),el("p",activity.packed.length?activity.packed.map(id=>d.objects.find(x=>x.id===id).name).join(", "):"Empty"));scene.append(destination);continue;}
  const b=button(activity.packed.includes(o.id)?"Remove "+o.name:"Select "+o.name,()=>act({type:activity.packed.includes(o.id)?"remove":"select",id:o.id}),"object-card");const icon=el("span",o.symbol,"object-icon");icon.setAttribute("aria-hidden","true");b.prepend(icon);b.setAttribute("aria-pressed",String(activity.selected===o.id));scene.append(b);
 }
 p.append(scene,el("p",activity.selected?"Selected: "+d.objects.find(o=>o.id===activity.selected).name:"No item selected."));
 const taskActions=el("div",undefined,"actions"),place=button("Place selected item",()=>act({type:"place"}),"primary");place.disabled=!activity.selected;const unselect=button("Clear selection",()=>act({type:"clearSelection"}));unselect.disabled=!activity.selected;taskActions.append(place,unselect,button("Observe or ask for an example",()=>act({type:"observe"})));p.append(taskActions);
 p.append(el("h3","Communication board"));
 const categories=el("div",undefined,"actions");
 for(const [id,label] of [["all","All words"],...A.groups.map(g=>[g.id,g.label]),["custom","My words"]]){const b=button(label,()=>{activityGroup=id;render();focusTitle();});b.setAttribute("aria-pressed",String(activityGroup===id));categories.append(b);}p.append(categories);
 const toggle=button(activitySymbols?"Hide symbols":"Show symbols",()=>{activitySymbols=!activitySymbols;render();focusTitle();});toggle.setAttribute("aria-pressed",String(activitySymbols));p.append(toggle);
 const msg=el("p",tokens.join(" ")||"Your message is empty.","message");msg.setAttribute("aria-live","polite");p.append(msg);
 const board=el("div",undefined,"board symbol-board");
 for(const [word,symbol] of A.board(activityGroup,customWords)){const b=button(word,()=>{if(tokens.length>=24){announce("Message board is full.");return;}tokens=[...tokens,word];msg.textContent=tokens.join(" ");sync();});if(activitySymbols){const icon=el("span",symbol,"board-symbol");icon.setAttribute("aria-hidden","true");b.prepend(icon);}b.dataset.scan="true";board.append(b);}p.append(board);
 const label=el("label","Type your own message");label.htmlFor="activity-message";const field=el("textarea");field.id="activity-message";field.maxLength=300;field.value=typed;field.addEventListener("input",()=>{typed=field.value;sync();});p.append(label,field);
 const full=()=>[tokens.join(" "),typed.trim()].filter(Boolean).join(" ");
 const controls=el("div",undefined,"actions");
 const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);msg.textContent=tokens.join(" ")||"Your message is empty.";sync();});
 const clear=button("Clear message",()=>{tokens=[];typed="";field.value="";msg.textContent="Your message is empty.";sync();});
 const speak=button("Speak message",()=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();globalThis.practiceAudio.readText(full());}else announce("Speech is unavailable in this browser.");});
 const send=button("Communicate",()=>{const value=full();if(!value||value.length>600)return;tokens=[];typed="";act({type:"message",value});},"primary");
 function sync(){undo.disabled=!tokens.length;send.disabled=!full()||full().length>600;speak.disabled=send.disabled;}
 for(const b of [undo,clear,speak,send])b.dataset.scan="true";controls.append(undo,clear,speak,send);p.append(controls);sync();
 const scan=el("div",undefined,"actions");scan.append(button("Next board control",()=>{const list=[...p.querySelectorAll("[data-scan]")].filter(b=>!b.disabled);const prev=p.querySelector(".scan-target");const idx=list.indexOf(prev);prev?.classList.remove("scan-target");const next=list[(idx+1)%list.length];if(next){next.classList.add("scan-target");announce("Selected: "+next.textContent);}}),button("Activate selected control",()=>{const target=p.querySelector(".scan-target");if(target&&!target.disabled)target.click();else announce("Choose the next board control first.");}));p.append(el("h3","Manual board scanning"),scan);
 const customLabel=el("label","Add a temporary practice word");customLabel.htmlFor="activity-custom";const custom=el("input");custom.id="activity-custom";custom.maxLength=40;p.append(customLabel,custom,button("Add word",()=>{try{customWords=A.addCustom(customWords,custom.value);activityGroup="custom";render();focusTitle();announce("Word added.");}catch(e){announce(e.message);}}));
 p.append(button("Take a break",()=>act({type:"pause"})),button("End practice",()=>{home();focusTitle();}));
}
function renderLife(){
 const e=C.current(life),p=panel(life.role==="staff"?"Staff simulator":"Student life simulator");
 p.append(el("p",e.setting,"muted"));if(life.contextId)p.append(guidance("Your room position and activity are retained during this conversation."));if(exploration)p.append(button("Return to exploration",()=>{stopSpeech();if(life.turn>0)exploration=X.remember(exploration,life);life=null;tokens=[];typed="";mode="explore";render();focusTitle();}));
 const scene=el("div",undefined,"life-scene");
 const art=el("div",undefined,"life-portrait portrait-"+e.name.toLowerCase()+" pose-"+life.pose);art.setAttribute("aria-hidden","true");
 for(const cls of ["portrait-hair","portrait-face","portrait-eyes","portrait-mouth","portrait-body"])art.append(el("span",undefined,cls));
 const dialog=el("div",undefined,"life-dialog");dialog.append(el("h3",e.name+" · "+e.relation),el("p",life.paused?"Take as much time as you need.":life.reply,"reply"));const hear=button("Hear character",()=>globalThis.practiceAudio.readText(life.paused?"Take as much time as you need.":life.reply,{character:e.name}),"character-audio");V.decorate(hear,V.icon("listen"));hear.dataset.explicitAudio="true";dialog.append(hear);scene.append(art,dialog);p.append(scene);
 if(life.paused){p.append(button("Resume when ready",()=>{life=L.resume(life);render();focusTitle();},"primary"),button("End practice",()=>{home();focusTitle();}));return;}
 function send(value,method){try{if("speechSynthesis" in window)window.speechSynthesis.cancel();life=C.send(life,value,method);tokens=[];typed="";render();focusTitle();announce(life.reply);}catch(err){announce(err.message);}}
 const modes=el("div",undefined,"actions communication-modes");for(const [id,label] of [["choice","Choose a reply"],["text","Write a reply"],["aac","Build a sentence with AAC"]]){const b=button(label,()=>{lifeMethod=id;render();focusTitle();});V.decorate(b,V.icon(id));b.setAttribute("aria-pressed",String(lifeMethod===id));modes.append(b);}p.append(modes);
 if(lifeMethod==="choice"){const choices=el("div",undefined,"visual-choices");C.options(life).forEach((opt,i)=>{const row=el("div",undefined,"spoken-choice"),hear=button("Hear choice "+(i+1),()=>globalThis.practiceAudio.readText(opt),"choice-audio");hear.setAttribute("aria-label","Hear choice "+(i+1));hear.textContent="🔊";hear.dataset.explicitAudio="true";row.append(hear,button(opt,()=>send(opt,"choice"),"choice-response"));choices.append(row);});p.append(choices);}
 if(lifeMethod==="text"){const label=el("label","Your reply");label.htmlFor="life-text";const field=el("textarea");field.id="life-text";field.maxLength=600;field.value=typed;const submit=button("Send written reply",()=>send(typed,"text"),"primary");submit.disabled=!typed.trim();field.addEventListener("input",()=>{typed=field.value;submit.disabled=!typed.trim();});p.append(label,field,submit);}
 if(lifeMethod==="aac"){const categories=el("div",undefined,"actions");for(const [id,label] of [["all","All words"],...A.groups.map(g=>[g.id,g.label]),...(life.contextId?[["context","Situation words"]]:[]),["custom","My words"]]){const b=button(label,()=>{lifeCategory=id;render();focusTitle();});b.setAttribute("aria-pressed",String(lifeCategory===id));categories.append(b);}p.append(categories);const msg=el("p",tokens.join(" ")||"Your message is empty.","message");msg.setAttribute("aria-live","polite");p.append(msg);const board=el("div",undefined,"board symbol-board");const submit=button("Communicate AAC sentence",()=>send(tokens.join(" "),"aac"),"primary");const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);sync();});const clear=button("Clear sentence",()=>{tokens=[];sync();});const voice=button("Speak sentence",()=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();globalThis.practiceAudio.readText(tokens.join(" "));}else announce("Speech unavailable.");});
 function sync(){msg.textContent=tokens.join(" ")||"Your message is empty.";submit.disabled=!tokens.length||tokens.join(" ").length>600;voice.disabled=submit.disabled;undo.disabled=!tokens.length;}
 for(const [word,symbol] of (lifeCategory==="context"?C.vocabulary(life):A.board(lifeCategory,customWords))){const b=button(word,()=>{if(tokens.length<24){tokens=[...tokens,word];sync();}});const i=el("span",symbol,"board-symbol");i.setAttribute("aria-hidden","true");b.prepend(i);b.dataset.scan="true";board.append(b);}p.append(board);const actions=el("div",undefined,"actions");for(const b of [undo,clear,voice,submit])b.dataset.scan="true";actions.append(undo,clear,voice,submit);p.append(actions);sync();
 const label=el("label","Add a practice word");label.htmlFor="life-custom";const field=el("input");field.id="life-custom";field.maxLength=40;p.append(label,field,button("Add word",()=>{try{customWords=A.addCustom(customWords,field.value);render();focusTitle();}catch(err){announce(err.message);}}));
 p.append(button("Next board control",()=>{const list=[...p.querySelectorAll("[data-scan]")].filter(b=>!b.disabled),prev=p.querySelector(".scan-target"),idx=list.indexOf(prev);prev?.classList.remove("scan-target");const n=list[(idx+1)%list.length];if(n){n.classList.add("scan-target");announce("Selected: "+n.textContent);}}),button("Activate selected control",()=>{const n=p.querySelector(".scan-target");if(n&&!n.disabled)n.click();}));
 }
 p.append(guidance("No score, timer or required response. You can change communication methods."),...(exploration?[]:[button("Another situation",()=>{stopSpeech();life=L.nextEvent(life);tokens=[];typed="";render();focusTitle();})]),button("Take a break",()=>{stopSpeech();life=L.pause(life);render();focusTitle();}),button("End practice",()=>{home();focusTitle();}));
}
function renderExplore(){
 const p=panel(exploration.role==="learner"?"Student town · Explore":"Staff residence · Explore"),here=X.current(exploration);
 p.append(el("p","You are at "+here.label+"."));
 if(exploration.paused){p.append(el("p","No response is required."),button("Resume exploration",()=>{exploration=X.resume(exploration);render();focusTitle();}),button("End practice",()=>{home();focusTitle();}));return;}
 p.append(guidance("Choose an adjacent place to move. You decide whether to approach anyone."));
 p.append(button("Play in game view",()=>{spatialEnabled=true;document.body.classList.add("picture-view","game-view");document.getElementById("picture-view").setAttribute("aria-pressed","true");render();focusTitle();globalThis.practiceAudio.readText("Tap a person or object to approach it. Choose a picture below the room to interact.");},"primary game-entry"));p.append(button(spatialEnabled?"Use location controls only":"Explore on foot",()=>{spatialEnabled=!spatialEnabled;render();focusTitle();}));if(spatialEnabled){if(!spatial||spatial.id!==here.id||spatial.role!==exploration.role)spatial=S.start(exploration.role,here.id);renderSpatial(p);}
 if(exploration.role==="learner"){const choices=Y.available(exploration.role,here.id);if(choices.length||here.id==="home"){p.append(el("h3","Things to do here"));const cards=el("div",undefined,"grid visual-launcher skill-links");for(const d of choices)cards.append(skillCard(d.title,d.art,()=>openDaily(d.id,true)));if(here.id==="home")for(const r of J.recipes)cards.append(skillCard(r.name,"plate",()=>{skillReturn=true;kitchen=skillCache["kitchen-"+r.id]||J.start(r.id);mode="kitchen";render();focusTitle();}));p.append(cards);}}const map=el("div",undefined,"explore-map");
 for(const n of X.map(exploration.role)){const cell=el("div",undefined,"map-tile");const icon=el("span",n.icon,"map-icon");icon.setAttribute("aria-hidden","true");cell.append(icon,el("strong",n.label));if(n.id===here.id){cell.classList.add("here");cell.append(el("p","You are here"));}else if(here.links.includes(n.id)){cell.append(button("Go to "+n.label,()=>{exploration=X.move(exploration,n.id);spatial=null;sceneSelection=null;render();focusTitle();}));}else cell.append(el("small","Explore connected places to reach here.","optional-guidance"));map.append(cell);}p.append(map);
 if(here.person){p.append(el("h3","People nearby"),button("Talk to "+here.person,()=>{if(spatialEnabled)spatial=S.approach(spatial,"person");openEncounter();},"primary"));}else p.append(el("p","No one is here to talk to right now. You can explore or rest."));
 p.append(button("Take a break",()=>{exploration=X.pause(exploration);render();focusTitle();}),button("End practice",()=>{home();focusTitle();}));
}
function openEncounter(){sceneSelection=null;stopSpeech();const result=X.encounter(exploration);exploration=result.world;life=result.conversation;lifeMethod="choice";lifeCategory="all";tokens=[];typed="";mode="life";render();focusTitle();}
function renderSpatial(p){
 const r=S.current(spatial);p.append(el("h3","Walk around "+r.label),guidance("Select an open tile or use direction buttons. Focus the map to move with arrow keys. Approach a character to talk."));
 const map=el("div",undefined,"spatial-map theme-"+r.theme);map.tabIndex=0;map.setAttribute("role","group");map.setAttribute("aria-label","Room movement map");
 function change(next,focusMap=false){
 const previous=spatial,previousRoom=S.current(previous),path=S.route(previousRoom,previous,next),beforeNpc=previousRoom.npc;
 const active=document.activeElement,control=active?.dataset?.roomControl;
 spatial=next;render();
 if(focusMap)document.querySelector(".spatial-map")?.focus();else if(control){const target=[...document.querySelectorAll("[data-room-control]")].find(b=>b.dataset.roomControl===control);if(target&&!target.disabled)target.focus();else focusTitle();}else focusTitle();
 if(!reduceMotion&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  const sprite=document.querySelector(".spatial-tile.avatar .room-sprite"),newMap=document.querySelector(".spatial-map");
  if(sprite&&path?.length&&typeof sprite.animate==="function"){const tile=newMap.querySelector(".spatial-tile"),gap=parseFloat(getComputedStyle(newMap).columnGap)||0,dx=tile.offsetWidth+gap,dy=tile.offsetHeight+gap;const frames=[previous,...path].map(q=>({transform:"translate("+((q.x-next.x)*dx)+"px,"+((q.y-next.y)*dy)+"px)"}));sprite.animate(frames,{duration:Math.min(700,90*path.length),easing:"linear"});}
  const afterNpc=S.current(next).npc,npcSprite=document.querySelector(".spatial-tile.npc .room-sprite");
  if(npcSprite&&beforeNpc&&afterNpc&&typeof npcSprite.animate==="function"&&(beforeNpc.x!==afterNpc.x||beforeNpc.y!==afterNpc.y)){const tile=newMap.querySelector(".spatial-tile"),gap=parseFloat(getComputedStyle(newMap).columnGap)||0;npcSprite.animate([{transform:"translate("+((beforeNpc.x-afterNpc.x)*(tile.offsetWidth+gap))+"px,"+((beforeNpc.y-afterNpc.y)*(tile.offsetHeight+gap))+"px)"},{transform:"translate(0,0)"}],{duration:180});}
 }
 announce(spatial.notice);
 }
 p.append(el("p","Avatar position: column "+(spatial.x+1)+", row "+(spatial.y+1)+"."));const motionLabel=el("label"," Reduce motion"),motion=el("input");motion.type="checkbox";motion.checked=reduceMotion;motion.addEventListener("change",()=>{reduceMotion=motion.checked;document.querySelectorAll(".room-sprite").forEach(n=>n.getAnimations?.().forEach(a=>a.cancel()));});motionLabel.prepend(motion);p.append(motionLabel);
 const keys={ArrowUp:"north",ArrowDown:"south",ArrowLeft:"west",ArrowRight:"east"};
 map.addEventListener("keydown",e=>{if(e.target===map&&Object.hasOwn(keys,e.key)){e.preventDefault();change(S.step(spatial,keys[e.key]),true);}});
 for(let y=0;y<r.height;y++)for(let x=0;x<r.width;x++){const here=spatial.x===x&&spatial.y===y,o=r.props.find(a=>a.x===x&&a.y===y),npc=r.npc&&r.npc.x===x&&r.npc.y===y;
 const b=button(here?"You":o?"▦":npc?"●":"·",()=>{if(o||npc){const next=D.select(spatial,o?o.id:"person");sceneSelection=next.selection;change(next.spatial);if(document.body.classList.contains("game-view")){const v=D.describe(roomGame,spatial,sceneSelection);if(v)globalThis.practiceAudio.readText(v.name+". "+v.actions.map(a=>a.label).join(". "));}}else{sceneSelection=null;change(S.walk(spatial,{x,y}));}},"spatial-tile"+(here?" avatar":o?" furniture":npc?" npc":""));
 b.setAttribute("aria-label",here?"Your avatar, column "+(x+1)+", row "+(y+1):o?"Approach "+o.label:npc?"Approach "+r.npc.name:"Move to column "+(x+1)+", row "+(y+1));if(here)b.setAttribute("aria-current","location");if(sceneSelection?.room===r.id&&sceneSelection?.id===(o?o.id:npc?"person":null))b.classList.add("scene-selected");if(here||npc||o){const art=el("span",undefined,"room-sprite "+(here?"sprite-player":npc?"sprite-person":"sprite-object object-"+o.id));art.setAttribute("aria-hidden","true");if(o)art.dataset.object=o.label;if(here)art.dataset.avatar=roomGame.avatar;if(npc)art.dataset.person=r.npc.name.toLowerCase();const cap=el("span",here?"You":npc?r.npc.name:o.label,"tile-caption");cap.setAttribute("aria-hidden","true");b.replaceChildren(art,cap);}b.tabIndex=-1;map.append(b);}
 p.append(map);renderSceneActions(p,change);
 const directions=el("div",undefined,"actions");for(const dir of Object.keys(S.dirs)){const b=button("Move "+dir,()=>change(S.step(spatial,dir)));b.dataset.roomControl=dir;directions.append(b);}const advance=button("See what happens next",()=>change(S.advance(spatial)));advance.dataset.roomControl="advance";directions.append(advance);p.append(directions,el("p",spatial.notice,"muted"));if(r.npc)p.append(el("p",r.npc.name+" · "+r.npc.routine,"muted"));
 const objects=el("div",undefined,"actions");for(const o of r.props){objects.append(button("Approach "+o.label,()=>change(S.approach(spatial,o.id))),button("Inspect "+o.label,()=>change(S.inspect(spatial,o.id))));}
 if(r.npc){objects.append(button("Approach "+r.npc.name,()=>change(S.approach(spatial,"person"))));const talk=button("Start nearby conversation",()=>{if(S.canTalk(spatial))openEncounter();});talk.disabled=!S.canTalk(spatial);objects.append(talk);}objects.classList.add("extended-room-controls");p.append(objects);renderContextOffer(p,change);renderRoomActivities(p,r,change);
}
function openContext(id){stopSpeech();const out=C.open(exploration,roomGame,spatial,id);exploration=out.world;roomGame=out.game;life=out.conversation;sceneSelection=null;lifeMethod="choice";lifeCategory="all";tokens=[];typed="";mode="life";render();focusTitle();}
function renderSceneActions(p,change){
 const inv=D.inventory(roomGame),strip=el("section",undefined,"scene-actions");strip.setAttribute("aria-label","Scene interactions");
 const bag=el("div",undefined,"scene-inventory"),symbol=el("span",inv.symbol);symbol.setAttribute("aria-hidden","true");bag.append(symbol,el("span",inv.label));strip.append(bag);
 const view=D.describe(roomGame,spatial,sceneSelection);
 if(view){strip.append(el("h3",view.name));const row=el("div",undefined,"scene-action-row");for(const a of view.actions){
  const b=button(a.label,()=>{const out=D.dispatch(roomGame,spatial,sceneSelection,a.type,a.id);if(!out.accepted)return;if(out.conversation){try{if(out.encounter)openContext(out.encounter);else openEncounter();}catch(err){announce(err.message);}return;}roomGame=out.game;change(out.spatial);const msg=a.type==="inspect"?spatial.notice:roomGame.notice;announce(msg);if(document.body.classList.contains("game-view"))globalThis.practiceAudio.readText(msg);},"scene-action");
  b.setAttribute("aria-label","Scene: "+a.label);b.dataset.roomControl="scene-"+a.type+"-"+a.id;const icon=el("span",a.symbol,"scene-action-icon");icon.setAttribute("aria-hidden","true");b.replaceChildren(icon,el("span",a.label));row.append(b);
 }strip.append(row);if(!view.near)strip.append(el("p","Move closer to interact."));}
 else strip.append(guidance("Tap a person or object in the room to interact."));
 p.append(strip);
}
function renderContextOffer(p,change){
 const e=C.candidate(roomGame,spatial);if(!e)return;
 const card=el("section",undefined,"context-offer");card.append(el("h3","Something happening nearby"),el("p",e.role==="staff"?"Jordan would like to update their preference.":e.name+" has something to ask you."));
 const engage=button("Listen to "+e.name,()=>{
  try{openContext(e.id);}catch(err){announce(err.message);}
 },"primary");engage.disabled=!S.canTalk(spatial);card.append(button("Move closer to "+e.name,()=>change(S.approach(spatial,"person"))),engage);
 if(C.canDefer(e.id))card.append(button("Skip this encounter",()=>{roomGame=C.defer(roomGame,spatial,e.id);change(spatial);announce(roomGame.notice);}));
 else card.append(el("p","You may listen now, leave the activity or take a break. Once Jordan communicates a changed preference, it is respected independently of your reply."));
 p.append(card);
}
function renderRoomActivities(p,r,change){
 const g=roomGame,actions=el("div",undefined,"actions");p.append(el("h3","Avatar appearance"));
 for(const name of G.avatars){const b=button(name+" outfit",()=>{roomGame=G.transition(roomGame,spatial,{type:"avatar",id:name});change(spatial);});b.setAttribute("aria-pressed",String(g.avatar===name));actions.append(b);}p.append(actions);
 p.append(el("h3","Optional room activities"),el("p",g.held?"Carrying: "+G.task(g.role,g.held).label:"Carrying: nothing"),el("p",g.notice,"room-activity-notice"));
 const tasks=G.relevant(g,spatial);if(!tasks.length){p.append(el("p","No activity here. You can explore or talk."));return;}
 function act(type,id){roomGame=G.transition(roomGame,spatial,{type,id});change(spatial);announce(roomGame.notice);}
 if(g.role==="staff"&&spatial.id==="living"){
  p.append(el("p",g.permission?"Jordan has requested a book near the sofa.":"No current request to prepare a book."));
  const ask=button("Ask Jordan about a book",()=>act("ask"));ask.disabled=!S.canTalk(spatial);const check=button("Check for a changed preference",()=>act("withdraw"));check.disabled=!S.canTalk(spatial)||!g.permission;p.append(ask,check);
 }
 for(const t of tasks){const box=el("section",undefined,"room-task");box.append(el("h4",t.title),el("p",g.placed.includes(t.id)?t.label+" is placed.":t.label+" is available for optional practice."));
  const row=el("div",undefined,"actions");
  for(const [type,label,where] of [["pick","Pick up "+t.label,t.source],["return","Return "+t.label,t.source],["place","Place "+t.label,t.dest],["retrieve","Retrieve "+t.label,t.dest]])if(spatial.id===where){const b=button(label,()=>act(type,t.id));b.disabled=!G.can(roomGame,spatial,type,t.id);row.append(b);}
  box.append(row);p.append(box);
 }
}
function renderKitchen(){
 const r=J.recipe(kitchen.id),p=panel(r.name+(kitchen.paused?" · Paused":""));
 function act(type,id){kitchen=J.transition(kitchen,{type,id});render();focusTitle();announce(kitchen.notice);}
 const instruction=el("p",kitchen.notice,"reply");if(skillReturn)p.append(button("Return to town",returnSkill));const hear=button("Hear cooking instructions",()=>globalThis.practiceAudio.readText(kitchen.notice),"character-audio");hear.dataset.explicitAudio="true";V.decorate(hear,"🔊");p.append(instruction,hear);
 if(kitchen.paused){p.append(button("Resume when ready",()=>act("resume"),"primary"),button("End practice",()=>{home();focusTitle();}));return;}
 const scene=el("div",undefined,"kitchen-scene");function tile(label,symbol,fn){const b=button(label,fn,"kitchen-tile"),i=el("span",symbol,"kitchen-symbol");i.setAttribute("aria-hidden","true");b.replaceChildren(i,el("span",label));return b;}
 const sink=tile("Wash hands","🚰",()=>act("wash"));sink.firstChild.replaceWith(I.art("sink"));sink.setAttribute("aria-pressed",String(kitchen.washed));scene.append(sink);
 for(const [id,label,symbol] of r.ingredients){const chosen=kitchen.items.includes(id),b=tile((chosen?"Remove ":"Add ")+label,symbol,()=>act(chosen?"remove":"add",id));b.setAttribute("aria-pressed",String(chosen));b.firstChild.replaceWith(I.art(id));scene.append(b);}
 const plate=el("div",undefined,"kitchen-plate");plate.append(el("h3","Your plate"),el("span",kitchen.items.length?r.ingredients.filter(i=>kitchen.items.includes(i[0])).map(i=>i[2]).join(" "):"🍽️","kitchen-symbol"));plate.lastChild.remove();const food=el("div",undefined,"plate-food");food.append(I.art("plate"));for(const id of kitchen.items)food.append(I.art(id));plate.append(food);plate.append(el("p",kitchen.items.length?r.ingredients.filter(i=>kitchen.items.includes(i[0])).map(i=>i[1]).join(", "):"Empty"));scene.append(plate);p.append(scene);
 const actions=el("div",undefined,"actions");actions.append(tile("Food is ready","✅",()=>act("finish")),tile("Start over","↩️",()=>act("reset")),tile("Take a break","⏸️",()=>act("pause")),button("End practice",()=>{home();focusTitle();}));p.append(actions);
 p.append(guidance("Virtual practice only. Ingredients are pictured as already prepared. No knives, heat or real food are used. Choose your own ingredients; there is no score."));
}
function skillCard(title,art,fn){const b=button(title,fn,"primary visual-mode skill-card");b.prepend(I.art(art));return b;}
function openDaily(id,fromTown){skillReturn=fromTown;daily=fromTown&&skillCache[id]?skillCache[id]:Y.start(id);mode="daily";render();focusTitle();}
function returnSkill(){stopSpeech();if(mode==="daily"){skillCache[daily.id]=daily;daily=null;}else if(mode==="kitchen"){skillCache["kitchen-"+kitchen.id]=kitchen;kitchen=null;}skillReturn=false;mode="explore";render();focusTitle();}
function renderDaily(){
 const d=Y.get(daily.id),p=panel(d.title+(daily.paused?" · Paused":""));
 function act(type,id){daily=Y.transition(daily,{type,id});render();focusTitle();announce(daily.notice);}
 const hear=button("Hear activity instructions",()=>practiceAudio.readText(daily.notice),"character-audio");hear.dataset.explicitAudio="true";V.decorate(hear,"🔊");p.append(el("p",daily.notice,"reply"),hear);
 if(skillReturn)p.append(button("Return to town",returnSkill));
 if(daily.paused){p.append(button("Resume when ready",()=>act("resume"),"primary"),button("End practice",()=>{home();focusTitle();}));return;}
 const scene=el("div",undefined,"daily-scene daily-"+d.id);
 for(const [id,label,art,price] of d.items){const chosen=daily.chosen.includes(id),b=skillCard((chosen?"Remove ":"Choose ")+label,art,()=>act(chosen?"remove":"select",id));b.classList.add("daily-object");b.setAttribute("aria-pressed",String(chosen));b.disabled=daily.stage!=="choosing";if(price)b.append(el("small","$"+price));scene.append(b);}
 const destination=el("div",undefined,"daily-destination");destination.append(I.art(d.art),el("h3",d.destination));const selected=el("div",undefined,"daily-selected");for(const id of daily.chosen){const item=d.items.find(i=>i[0]===id);selected.append(I.art(item[2]));}destination.append(selected,el("p",daily.chosen.length?d.items.filter(i=>daily.chosen.includes(i[0])).map(i=>i[1]).join(", "):"Empty"));if(d.id==="shopping")destination.append(el("p","Practice money: $"+(10-Y.cost(daily))+" remaining"));scene.append(destination);p.append(scene);
 const actions=el("div",undefined,"actions");const next=button(Y.actionLabel(daily),()=>act("continue"),"primary");next.disabled=daily.stage==="done";V.decorate(next,"▶");actions.append(next,button("Change plan",()=>act("back")),button("Ask "+d.person+" for help",()=>act("help")),button("Take a break",()=>act("pause")),button("Start over",()=>act("reset")),button("End practice",()=>{home();focusTitle();}));p.append(actions);
 if(daily.stage==="done"&&!reduceMotion&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)destination.animate?.([{transform:"scale(.98)"},{transform:"scale(1)"}],{duration:180});
 p.append(guidance("This is fictional practice. You can choose, change, observe or stop. No real money, travel or equipment is used."));
}
home();