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
