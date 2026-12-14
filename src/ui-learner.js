"use strict";
// Focused learner entry: one action at a time, with explicit role and contextual replies.
function startLearnerPlay(){
 exploration=X.start("learner",Math.floor(Math.random()*4294967296));roomGame=G.start("learner");
 guidedReturn=false;learnerPaused=false;learnerChat=null;mode="learner-hub";render();focusTitle();
}
function learnerHome(){learnerChat=null;learnerPaused=false;guidedReturn=false;mode="learner-hub";render();focusTitle();}
function renderLearnerHub(){
 const p=panel("Where would you like to go?");
 if(learnerPaused){p.append(el("p","Take your time. You can come back whenever you want."),button("Keep playing",()=>{learnerPaused=false;render();focusTitle();},"primary"),button("Stop playing",()=>{home();focusTitle();}));return;}
 p.append(el("p","You are playing as yourself. Choose one place or activity.","player-role"));
 const board=el("div",undefined,"grid visual-launcher learner-places");
 for(const [label,art,action] of [["Visit the café","cafe-interior",()=>openLearnerChat("cafe")],["Talk with Morgan","photo",()=>openLearnerChat("friend")],["Go bowling","golf",()=>{guidedReturn=true;openPersonal("bowling");}]]){
  const b=button(label,action,"primary visual-mode");b.prepend(recreationArt(art));b.dataset.scan="true";board.append(b);
 }
 p.append(board,...manualScanControls(board),button("Take a break",()=>{learnerPaused=true;render();focusTitle();}),button("Stop playing",()=>{home();focusTitle();}));
 const more=el("details",undefined,"learner-more");more.append(el("summary","Want to explore more?"),el("p","The full town has more places and activities. You can return to this simple start from the main menu."),button("Explore full town",()=>{guidedReturn=false;mode="explore";render();focusTitle();}));p.append(more);
}
function openLearnerChat(id){learnerChat=learnerDialogue.start(id);mode="learner-chat";render();focusTitle();}
function renderLearnerChat(){
 const d=learnerDialogue.scene(learnerChat.id),n=learnerDialogue.current(learnerChat),p=panel(d.title);
 p.append(el("p","You: "+d.player+"  ·  "+d.person+": "+d.other,"player-role"));
 if(learnerChat.lastChoice)p.append(el("p","You said: "+learnerChat.lastChoice,"player-turn"));
 const scene=el("div",undefined,"learner-chat-scene");
 const picture=characterIllustration(d.person,"listening");const speech=el("div",undefined,"learner-speech");
 speech.append(el("h3",d.person+" says:"),el("p",n.line,"reply"));
 const hear=button("Hear "+d.person,()=>practiceAudio.readAuthored(n.line,{character:d.person}),"character-audio");hear.dataset.explicitAudio="true";speech.append(hear);scene.append(picture,speech);p.append(scene);
 const reply=(index)=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"choose",index});render();focusTitle();if(document.getElementById("audio-auto").checked)practiceAudio.readAuthored(learnerDialogue.current(learnerChat).line,{character:d.person});};
 if(learnerChat.paused){p.append(el("p","Take as much time as you need."),button("Keep talking",()=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"resume"});render();focusTitle();},"primary"),button("Leave conversation",learnerHome));return;}
 if(n.choices.length){
  p.append(el("h3","What would you like to say?"));
  const board=el("div",undefined,"learner-replies");
  for(const [i,[label]] of n.choices.entries()){const row=el("div",undefined,"spoken-choice"),speak=button("Hear reply "+(i+1),()=>practiceAudio.readAuthored(label),"choice-audio");speak.dataset.explicitAudio="true";speak.textContent="🔊";speak.setAttribute("aria-label","Hear reply "+(i+1));const b=button(label,()=>reply(i),"choice-response");b.dataset.scan="true";row.append(speak,b);board.append(row);}
  p.append(board,...manualScanControls(board));
  const more=el("details",undefined,"learner-more");more.append(el("summary","Use your own words (optional)"),el("p","This is a scripted practice conversation. Try one of the suggested replies or use the communication tools to speak your own words."));const input=el("input");input.maxLength=300;input.setAttribute("aria-label","Your own reply");const send=button("Send reply",()=>{const clean=v=>v.trim().toLowerCase().replace(/[’]/g,"'").replace(/[.!?,]+$/g,"");const i=n.choices.findIndex(c=>clean(c[0])===clean(input.value));if(i>=0)reply(i);else{input.value="";announce("Morgan may not understand that reply in this practice. You can choose a suggested reply or leave.");}});more.append(input,send);p.append(more);
 }else p.append(el("p","You can choose another activity now."),button("Choose another activity",learnerHome,"primary"));
 p.append(button("Take a break",()=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"pause"});render();focusTitle();}),button("Leave conversation",learnerHome));
}
