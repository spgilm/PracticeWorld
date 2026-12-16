/**
 * Authored adventure renderer. Reads and updates the shell's adventure state through adventureKit; no independent persistence.
 * Classic deferred script: definitions are loaded before app.js; shell state is read only when called.
 */
"use strict";

/**
 * Render the current authored adventure situation and available choices.
 * @returns {void} Replaces panel and binds transition handlers; does not choose for the player.
 */
function renderAdventure(){
 if(adventureKit.isJourney(adventure.id)){renderConnectedJourney();return;}
 const d=adventureKit.get(adventure.id),p=panel(d.title);
 const act=(type,index)=>{adventure=adventureKit.transition(adventure,{type,index});render();focusTitle();};
 const end=()=>{home();focusTitle();};
 const hear=authoredLineButton;
 if(adventure.paused){p.append(el("p","Take as much time as you need."),button("Resume adventure",()=>act("resume"),"primary"),button("End adventure",end));return;}
 if(adventure.done){p.append(el("p","Your adventure is finished. You explored "+adventure.history.length+" situations. You can try another adventure or stop."),button("Play again",()=>act("reset"),"primary"),button("Choose another adventure",end));return;}
 const step=d.steps[adventure.index];p.append(el("p","Situation "+(adventure.index+1)+" of "+d.steps.length));
 const illustration=el("span",d.icon,"kitchen-launch-icon");illustration.setAttribute("aria-hidden","true");p.append(illustration,el("h3",step.prompt),hear("Hear situation",step.prompt));
 const board=el("div",undefined,"grid");
 if(adventure.feedback===null){
  step.choices.forEach(([label],i)=>{const b=button(label,()=>act("choose",i),"primary");b.dataset.scan="true";board.append(b);});
  const skip=button("Skip this situation",()=>act("skip"));skip.dataset.scan="true";board.append(skip);
 }else{
  const selected=step.choices[adventure.history.at(-1).choice][0];p.append(el("p","Your choice: "+selected),el("p",adventure.feedback,"reply"),hear("Hear feedback",adventure.feedback));
  for(const [label,type] of [["Continue adventure","next"],["Change my choice","change"]]){const b=button(label,()=>act(type),"primary");b.dataset.scan="true";board.append(b);}
 }
 for(const [label,fn] of [["Take a break",()=>act("pause")],["End adventure",end]]){const b=button(label,fn);b.dataset.scan="true";board.append(b);}
 p.append(board);const scan=el("div",undefined,"actions");scan.append(...manualScanControls(board));p.append(scan);
 p.append(guidance("No score or timer. You can skip, change your mind, or stop."));
}

// Uses the existing adventure state and global pause/AAC lifecycle.
let connectedJourneyReturnToApartment=false;
function openConnectedJourney(id,returnToApartment=false){
 connectedJourneyReturnToApartment=id==="home-routine"&&returnToApartment===true;
 adventure=adventureKit.start(id);mode="adventure";render();focusTitle();
}
// Authored pictograms are decorative; visible labels remain the accessible names.
function journeyChoiceSymbol(label){
 const symbols={"Pack a snack":"🍎","Pack a book":"📖","Go without a bag":"🎒","Take the bus":"🚌","Walk into town":"👣","Visit the café":"☕","Visit the library":"📚","Relax at the park":"🌳","Review a sandwich order":"🥪","Pay 3 pretend dollars":"🪙","Eat my sandwich":"🥪","Eat my packed snack":"🍎","Read my book":"📖","Read my own book":"📖","Read a library book":"📚","Watch the birds":"🐦","Enjoy the view":"🌳","More park choices":"⋯","Paint a landscape":"🏞️","Make a pattern":"🔷","Just look around":"👀","Blue sky":"🌤️","Sunset sky":"🌇","Add mountains":"⛰️","Add a garden":"🌼","Add stars":"⭐","Add butterflies":"🦋","Make circles":"🔵","Make squares":"🟦","Make waves":"🌊","Ocean colors":"🌊","Sunset colors":"🌇","Garden colors":"🌿","Display my picture":"🖼️","Walk to the restaurant":"👣","Get off at the restaurant":"🍽️","Ask for help finding my stop":"🙋","Choose a table":"🪑","Ask for a quiet table":"🪑","Ask to order my meal":"💬","Ask what is in my meal":"💬","Ask for the bill":"🧾","Pay 4 pretend dollars":"🪙","Ask for help with the bill":"🙋","Enjoy my meal":"🍽️","Take my meal home":"🛍️","Cancel before paying":"↩️","Get ready for my day":"👕","Make a simple breakfast":"🍽️","Wet my hands":"💧","Rub my hands with soap":"🧼","Rinse and turn off the water":"🚰","Dry my hands":"🧻","Choose a shirt":"👕","Choose a sweater":"🧥","Keep my clothes":"👕","Rest for now":"🛋️","Relax at home":"🛋️","Pour a cup of water":"🥛","Enjoy my water":"💧","Save my water for later":"🥛","Enjoy my breakfast":"🍽️","Save my breakfast for later":"🍽️","Stop and turn off the water":"🚰"};
 return Object.hasOwn(symbols,label)?symbols[label]:"";
}
// Fixed original artwork: decorative only, never generated from participant input.
function journeyObjectArt(kind){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 96 72");svg.setAttribute("width","64");svg.setAttribute("height","48");svg.setAttribute("aria-hidden","true");svg.classList.add("journey-object-art");
 const shapes={
  Bag:'<path d="M34 19V12Q48 0 62 12V19" fill="none" stroke="#244d68" stroke-width="5"/><rect x="20" y="18" width="56" height="49" rx="12" fill="#5ca7c5" stroke="#244d68" stroke-width="3"/><rect x="29" y="43" width="38" height="19" rx="6" fill="#b9dff0" stroke="#244d68" stroke-width="2"/>',
  Book:'<path d="M48 18Q29 8 9 15V57Q29 51 48 63Q67 51 87 57V15Q67 8 48 18Z" fill="#fff1cc" stroke="#405b80" stroke-width="3"/><path d="M48 18V63M17 26L39 31M17 36L39 41M57 31L79 26M57 41L79 36" stroke="#405b80" stroke-width="2"/>',
  Snack:'<circle cx="48" cy="41" r="23" fill="#e47c65" stroke="#934a3d" stroke-width="3"/><path d="M48 20Q43 8 54 7M48 19Q68 0 73 17Q65 25 48 19Z" fill="#6b9c60" stroke="#466f42" stroke-width="3"/>',
  Bread:'<path d="M20 28Q8 12 31 8H65Q88 12 76 28V61Q48 70 20 61Z" fill="#c38c50" stroke="#8f5f35" stroke-width="3"/><path d="M26 30Q15 18 34 15H62Q81 18 70 30V55Q48 62 26 55Z" fill="#ffdf9c"/>',
  Fruit:'<circle cx="35" cy="42" r="19" fill="#e47c65" stroke="#934a3d" stroke-width="3"/><circle cx="63" cy="43" r="19" fill="#f1bc58" stroke="#ad7c38" stroke-width="3"/><path d="M35 23Q30 9 43 9M63 23Q66 11 77 13" fill="none" stroke="#497c4a" stroke-width="4"/>',
  Sandwich:'<path d="M9 23L48 8 87 23 48 47Z" fill="#f5dba2" stroke="#9a693c" stroke-width="3"/><path d="M9 28L48 51 87 28 87 39 48 62 9 39Z" fill="#7bab63" stroke="#466f42" stroke-width="2"/><path d="M9 40L48 63 87 40 87 48 48 69 9 48Z" fill="#efbd70" stroke="#9a693c" stroke-width="2"/>',
  Soup:'<ellipse cx="48" cy="28" rx="39" ry="17" fill="#e8a456" stroke="#9b6841" stroke-width="3"/><path d="M9 28Q13 65 48 65Q83 65 87 28Q48 48 9 28Z" fill="#72a9b9" stroke="#405b80" stroke-width="3"/><path d="M32 22Q28 14 34 6M53 22Q49 14 55 6" fill="none" stroke="#9b6841" stroke-width="2"/>',
  Shirt:'<path d="M32 10L15 20 5 42 25 48 30 38V65H66V38L71 48 91 42 81 20 64 10Q48 29 32 10Z" fill="#64a6a4" stroke="#365c65" stroke-width="3"/>',
  Sweater:'<path d="M34 9L13 17 4 60 22 64 30 35V68H66V35L74 64 92 60 83 17 62 9Q48 26 34 9Z" fill="#ba95c1" stroke="#6b4d78" stroke-width="3"/><path d="M31 60H65" stroke="#6b4d78" stroke-width="3"/>',
  Water:'<path d="M23 10H73L65 65H31Z" fill="#dceff5" stroke="#49778b" stroke-width="3"/><path d="M28 34Q48 29 68 34L64 61H32Z" fill="#77b8d5"/>',
  Nothing:'<rect x="12" y="9" width="72" height="54" rx="12" fill="#e5edf2" stroke="#8b9eac" stroke-width="3" stroke-dasharray="6 5"/>'
 };
 svg.innerHTML=Object.hasOwn(shapes,kind)?shapes[kind]:shapes.Nothing;return svg;
}
function journeyPictureChoice(label){
 return ({"Pack a snack":"Snack","Pack a book":"Book","Go without a bag":"Bag","Pick up bread":"Bread","Pick up fruit":"Fruit","Place bread on plate":"Bread","Place fruit on plate":"Fruit","Eat my sandwich":"Sandwich","Eat my packed snack":"Snack","Read my book":"Book","Read my own book":"Book","Unpack my groceries":"Bag","Carry groceries home":"Bag","Choose a sandwich ($3)":"Sandwich","Choose soup ($4)":"Soup","Choose fruit":"Fruit","Choose bread":"Bread","Choose a shirt":"Shirt","Choose a sweater":"Sweater","Pour a cup of water":"Water"})[label]||null;
}
// Inspecting is read-only: no item is consumed, no speech or state change is required.
function journeyBelongings(s){
 const section=el("section",undefined,"journey-belongings"),toggle=button("Look in my bag",()=>{const open=contents.hidden;contents.hidden=!open;toggle.setAttribute("aria-expanded",String(open));});
 toggle.dataset.scan="true";toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-controls","journey-bag-contents");toggle.prepend(journeyObjectArt("Bag"));
 const contents=el("div",undefined,"journey-bag-contents");contents.id="journey-bag-contents";contents.hidden=true;
 const places=s.id==="grocery-day"?[["Basket",s.basket],["Bag",s.bag],["Counter",s.counter],["Plate",s.item],["Cupboard",s.cupboard]]:s.id==="restaurant-day"?[["Selected meal",s.order],["Meal at table",s.item],["Take-home bag",s.bag]]:[["Packed item",s.bag],["Bought food",s.item]];
 for(const [label,value] of places){const row=el("div",undefined,"journey-object");row.append(journeyObjectArt(value),el("span",label+": "+(value==="Nothing"?"Empty":value)));contents.append(row);}
 section.append(toggle,contents);return section;
}
// Render only allowlisted authored art attributes; no remote assets or animation.
function journeyCanvas(s){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 280 150");svg.setAttribute("aria-hidden","true");svg.classList.add("journey-canvas");
 const colors={Plain:["#f8f2e5","#83a6b1","#d7a96c"],Blue:["#c7e6f6","#3b8ca4","#edb95f"],Sunset:["#f7d1ad","#b75c86","#755a9c"],Green:["#e2efc7","#4a936e","#d2a34e"]};
 const [bg,accent,other]=Object.hasOwn(colors,s.sky)?colors[s.sky]:colors.Plain;
 function draw(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));svg.append(e);}
 const rect=(x,y,width,height,fill,rx=0)=>draw("rect",{x,y,width,height,fill,rx});
 const circle=(cx,cy,r,fill)=>draw("circle",{cx,cy,r,fill});
 const path=(d,fill)=>draw("path",{d,fill});
 rect(0,0,280,150,bg,10);
 if(s.shape==="Mountains"){path("M0 150L75 37 132 105 195 22 280 150Z",accent);path("M133 97L195 22 228 71 195 55 177 71Z","#fff9e7");}
 if(s.shape==="Garden"){rect(0,90,280,60,accent);for(const x of [36,86,140,194,244]){rect(x-2,78,4,48,"#396f51");for(const [dx,dy] of [[-7,0],[7,0],[0,-8],[0,8]])circle(x+dx,78+dy,7,other);circle(x,78,5,"#fff0aa");}}
 if(s.shape==="Circles")for(const y of [38,112])for(const x of [38,106,174,242])circle(x,y,23,x%3===0?other:accent);
 if(s.shape==="Squares")for(const y of [15,85])for(const x of [15,85,155,225])rect(x,y,40,40,x%3===0?other:accent,5);
 if(s.shape==="Waves")for(const y of [25,70,115])path("M0 "+y+"Q35 "+(y-25)+" 70 "+y+"T140 "+y+"T210 "+y+"T280 "+y+"V"+(y+12)+"Q245 "+(y+37)+" 210 "+(y+12)+"T140 "+(y+12)+"T70 "+(y+12)+"T0 "+(y+12)+"Z",y===70?other:accent);
 if(s.detail==="Stars")for(const [x,y] of [[35,22],[140,28],[245,20]])path("M"+x+" "+(y-11)+"l3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z","#fff4a5");
 if(s.detail==="Butterflies")for(const [x,y] of [[44,40],[226,48]]){circle(x-7,y-5,9,other);circle(x+7,y-5,9,other);circle(x-5,y+7,6,other);circle(x+5,y+7,6,other);rect(x-1,y-8,2,20,"#40545b");}
 const figure=el("figure",undefined,"journey-art-preview");
 figure.append(svg,el("figcaption","My picture: "+s.sky+" · "+s.shape+" · "+s.detail));
 return figure;
}
// Fixed visual cues reflect only authored pretend routine state. No clinical tracking.
function homeRoutinePreview(s){
 const figure=el("figure",undefined,"journey-object");
 const sink=["sink","soap","rinse","dry"].includes(s.node),clothes=s.node==="clothes"||s.node==="next",food=["kitchen","plate"].includes(s.node),water=["drink","cup"].includes(s.node);
 const kind=clothes?(s.clothes==="Sweater"?"Sweater":"Shirt"):food?(s.breakfast==="Bread"?"Bread":"Fruit"):water?"Water":null;
 if(kind)figure.append(journeyObjectArt(kind));
 else{const symbol=el("span",sink?"🚰":"🏠","kitchen-launch-icon");symbol.setAttribute("aria-hidden","true");figure.append(symbol);}
 const label=sink?"Hands: "+s.hands:clothes?"Clothes: "+s.clothes:food?"Breakfast: "+s.breakfast:water?"Drink: "+s.drink:"At home";
 figure.append(el("figcaption",label));return figure;
}
function renderConnectedJourney(){
 const d=adventureKit.get(adventure.id),n=adventureKit.journeyCurrent(adventure);
 const p=panel(n.title);p.classList.add("world-conversation");
 const act=(type,index)=>{adventure=adventureKit.transition(adventure,{type,index});render();focusTitle();};
 const end=()=>{const apartment=adventure.id==="home-routine"&&connectedJourneyReturnToApartment;adventure=null;connectedJourneyReturnToApartment=false;if(apartment){mode="personal";render();focusTitle();}else learnerHome();};
 const scanButton=(label,fn,cls)=>{const b=button(label,fn,cls);b.dataset.scan="true";return b;};
 const board=el("div",undefined,"learner-replies");
 if(adventure.paused){
  p.append(el("p","Take as much time as you need."));
  board.append(scanButton("Resume adventure",()=>act("resume"),"primary"),scanButton("Leave adventure",end));
  p.append(board,...manualScanControls(board));return;
 }
 p.append(el("p",d.title,"player-role"));
 if(adventure.id==="art-day")p.append(journeyCanvas(adventure));else p.append(V.art(n.art));
 p.append(el("p",n.prompt,"reply"),authoredLineButton("Hear what is happening",n.prompt));
 // Visible, text-based feedback. Story money and objects are not shared with free play.
 const supplies=el("p","Bag: "+adventure.bag+" · Pretend dollars: "+adventure.coins+" · Food bought: "+adventure.item,"player-role");
 if(!["art-day","home-routine"].includes(adventure.id))p.append(supplies);
 if(adventure.id==="home-routine")p.append(homeRoutinePreview(adventure));
 if(adventure.id==="restaurant-day"){const meal=adventure.order!=="Nothing"?adventure.order:adventure.item!=="Nothing"?adventure.item:adventure.bag;const card=el("div",undefined,"journey-object");card.append(journeyObjectArt(meal),el("span",meal==="Nothing"?"No meal selected":meal));p.append(card);}
 if(adventure.id==="grocery-day")p.append(el("p","Basket: "+adventure.basket+" · Counter: "+adventure.counter+" · Cupboard: "+adventure.cupboard,"player-role"));
 if(!["art-day","home-routine"].includes(adventure.id))board.append(journeyBelongings(adventure));
 if(adventure.done){
  if(adventure.activity!=="Not chosen")p.append(el("p","You chose: "+adventure.activity));
  board.append(scanButton("Play this day again",()=>act("reset"),"primary"),scanButton("Choose another activity",end));
 }else{
  p.append(el("h3","What would you like to do?"));
  n.choices.forEach((choice,i)=>{
   const row=el("div",undefined,"spoken-choice");
   const hear=authoredLineButton("Hear choice "+(i+1),choice.label);
   hear.classList.add("choice-audio");hear.textContent="🔊";
   hear.setAttribute("aria-label","Hear choice "+(i+1)+": "+choice.label);
   const response=scanButton(choice.label,()=>act("choose",i),"choice-response world-answer tone-"+["sky","mint","sun"][i%3]);
   const picture=journeyPictureChoice(choice.label);
   if(picture){response.querySelector(".action-symbol")?.remove();response.prepend(journeyObjectArt(picture));}
   else if(!V.actionIcon(choice.label))V.decorate(response,journeyChoiceSymbol(choice.label));
   row.append(hear,response);
   board.append(row);
  });
 }
 if(adventure.history.length)board.append(scanButton("Go back one choice",()=>act("undo")));
 board.append(scanButton("Take a break",()=>act("pause")),scanButton("Leave adventure",end));
 p.append(board,...manualScanControls(board),guidance("This is a pretend day. You can change your mind or leave. No score or timer."));
}
