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
function openConnectedJourney(id){
 adventure=adventureKit.start(id);mode="adventure";render();focusTitle();
}
// Authored pictograms are decorative; visible labels remain the accessible names.
function journeyChoiceSymbol(label){
 const symbols={"Pack a snack":"🍎","Pack a book":"📖","Go without a bag":"🎒","Take the bus":"🚌","Walk into town":"👣","Visit the café":"☕","Visit the library":"📚","Relax at the park":"🌳","Review a sandwich order":"🥪","Pay 3 pretend dollars":"🪙","Eat my sandwich":"🥪","Eat my packed snack":"🍎","Read my book":"📖","Read my own book":"📖","Read a library book":"📚","Watch the birds":"🐦","Enjoy the view":"🌳","More park choices":"⋯"};
 return Object.hasOwn(symbols,label)?symbols[label]:"";
}
function renderConnectedJourney(){
 const d=adventureKit.get(adventure.id),n=adventureKit.journeyCurrent(adventure);
 const p=panel(n.title);p.classList.add("world-conversation");
 const act=(type,index)=>{adventure=adventureKit.transition(adventure,{type,index});render();focusTitle();};
 const end=()=>{adventure=null;learnerHome();};
 const scanButton=(label,fn,cls)=>{const b=button(label,fn,cls);b.dataset.scan="true";return b;};
 const board=el("div",undefined,"learner-replies");
 if(adventure.paused){
  p.append(el("p","Take as much time as you need."));
  board.append(scanButton("Resume adventure",()=>act("resume"),"primary"),scanButton("Leave adventure",end));
  p.append(board,...manualScanControls(board));return;
 }
 p.append(el("p",d.title,"player-role"),V.art(n.art));
 p.append(el("p",n.prompt,"reply"),authoredLineButton("Hear what is happening",n.prompt));
 // Visible, text-based feedback. Story money and objects are not shared with free play.
 const supplies=el("p","Bag: "+adventure.bag+" · Pretend dollars: "+adventure.coins+" · Food bought: "+adventure.item,"player-role");
 p.append(supplies);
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
   if(!V.actionIcon(choice.label))V.decorate(response,journeyChoiceSymbol(choice.label));
   row.append(hear,response);
   board.append(row);
  });
 }
 if(adventure.history.length)board.append(scanButton("Go back one choice",()=>act("undo")));
 board.append(scanButton("Take a break",()=>act("pause")),scanButton("Leave adventure",end));
 p.append(board,...manualScanControls(board),guidance("This is a pretend day. You can change your mind or leave. No score or timer."));
}
