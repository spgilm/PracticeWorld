/**
 * ui-learner.js — Focused learner entry and turn-by-turn role-labeled dialogue. Keep the first actions clear and optional tools progressively disclosed.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// These optional words are visit-local and never enter the authored dialogue engine.
let learnerReplyDraft="",learnerReplyOpen=false;
function resetLearnerReply(){learnerReplyDraft="";learnerReplyOpen=false;}
// Focused learner entry: one action at a time, with explicit role and contextual replies.
function startLearnerPlay(){
 exploration=X.start("learner",Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom("learner");
 resetLearnerReply();guidedReturn=false;learnerPaused=false;learnerChat=null;mode="learner-hub";render();focusTitle();
}
function learnerHome(){stopSpeech();resetLearnerReply();learnerChat=null;learnerPaused=false;guidedReturn=false;mode="learner-hub";render();focusTitle();}
function renderLearnerHub(){
 const p=panel("Where would you like to go?");
 if(learnerPaused){p.append(el("p","Take your time. You can come back whenever you want."),button("Keep playing",()=>{learnerPaused=false;render();focusTitle();},"primary"),button("Stop playing",()=>{home();focusTitle();}));return;}
 p.classList.add("world-learner");p.append(worldWelcome(),el("p","You are playing as yourself. Choose one place or activity.","player-role"));
 const board=el("div",undefined,"grid visual-launcher learner-places");
 for(const [label,art,tone,action] of [["Visit the café","cafe","sun",()=>openLearnerChat("cafe")],["Talk with Morgan","talk","sky",()=>openLearnerChat("friend")],["Go bowling","bowling","lilac",()=>{guidedReturn=true;openPersonal("bowling");}]]){
  const b=worldTile(label,action,art,tone);b.dataset.scan="true";board.append(b);
 }
 const support=el("div",undefined,"world-support");support.append(worldTile("Take a break",()=>{learnerPaused=true;render();focusTitle();},"calm","mint"),worldTile("Stop playing",()=>{home();focusTitle();},"no","rose"));const freePlay=el("div",undefined,"world-play-grid");freePlay.append(worldTile("Make a café snack",openCafePlay,"cafe","sun"),worldTile("Grow a garden",()=>{guidedReturn=true;openPersonal("garden");},"calm","mint"));freePlay.append(worldTile("Go grocery shopping",()=>openMarketPlay("shop"),"town","sky"),worldTile("Play with a pet",()=>openMarketPlay("pet"),"home","lilac"));p.append(board,freePlay,support,button("Customize my avatar",openAvatarEditor),...manualScanControls(p));
 const more=el("details",undefined,"learner-more");more.append(el("summary","Want to explore more?"),el("p","The full town has more places and activities. You can return to this simple start from the main menu."),button("Explore full town",()=>{guidedReturn=false;mode="explore";render();focusTitle();}));p.append(more);
}
function openLearnerChat(id){stopSpeech();resetLearnerReply();learnerChat=learnerDialogue.start(id);mode="learner-chat";render();focusTitle();}
function renderLearnerChat(){
 const d=learnerDialogue.scene(learnerChat.id),n=learnerDialogue.current(learnerChat),p=panel(d.title);
 p.classList.add("world-conversation");p.append(el("p","You: "+d.player+"  ·  "+d.person+": "+d.other,"player-role"));
 if(learnerChat.lastChoice)p.append(el("p","You said: "+learnerChat.lastChoice,"player-turn"));
 const scene=el("div",undefined,"learner-chat-scene");
 const picture=d.person==="Morgan"?worldMorgan():characterIllustration(d.person,"listening");const portrait=el("div",undefined,"world-portrait");portrait.append(picture);const speech=el("div",undefined,"learner-speech");speech.dataset.character=d.person;
 speech.append(el("h3",d.person+" says:"),el("p",n.line,"reply"));
 const hear=button("Hear "+d.person,()=>practiceAudio.readAuthored(n.line,{character:d.person}),"character-audio");hear.dataset.explicitAudio="true";speech.append(hear);scene.append(portrait,speech);p.append(scene);
 const reply=(index)=>{stopSpeech();resetLearnerReply();learnerChat=learnerDialogue.transition(learnerChat,{type:"choose",index});render();focusTitle();};
 if(learnerChat.paused){p.append(el("p","Take as much time as you need."),button("Keep talking",()=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"resume"});render();focusTitle();},"primary"),button("Leave conversation",learnerHome));return;}
 if(n.choices.length){
  p.append(el("h3","What would you like to say?"));
  const board=el("div",undefined,"learner-replies");
  for(const [i,[label]] of n.choices.entries()){const row=el("div",undefined,"spoken-choice"),speak=button("Hear reply "+(i+1),()=>practiceAudio.readAuthored(label),"choice-audio");speak.dataset.explicitAudio="true";speak.textContent="🔊";speak.setAttribute("aria-label","Hear reply "+(i+1)+": "+label);const b=button(label,()=>reply(i),"choice-response world-answer tone-"+["sky","mint","sun"][i%3]);b.dataset.scan="true";row.append(speak,b);board.append(row);}
  p.append(board,...manualScanControls(board));
  const more=el("details",undefined,"learner-more learner-own-reply");
  more.open=learnerReplyOpen;more.addEventListener("toggle",()=>{if(more.isConnected)learnerReplyOpen=more.open;});
  more.append(el("summary","Use your own words (optional)"),el("p","Only suggested replies continue this scripted practice. You can still say your own words."));
  const label=el("label","Your own reply");label.htmlFor="learner-own-reply";
  const input=el("input");input.id=label.htmlFor;input.maxLength=300;input.setAttribute("aria-label","Your own reply");input.value=learnerReplyDraft;
  const feedback=el("p",undefined,"learner-reply-feedback");feedback.setAttribute("role","status");
  const send=button("Send reply",()=>{
   const clean=v=>v.trim().toLowerCase().replace(/[’]/g,"'").replace(/[.!?,]+$/g,"");
   const i=n.choices.findIndex(c=>clean(c[0])===clean(input.value));
   if(i>=0)reply(i);else{
    feedback.textContent="Your words are still here. You can speak them, edit them, or choose a suggested reply.";
    practiceAudio.readStatus(feedback.textContent);
   }
  });
  const speak=button("Speak my reply",()=>practiceAudio.readText(input.value));speak.dataset.explicitAudio="true";
  const clear=button("Clear my reply",()=>{stopSpeech();input.value="";learnerReplyDraft="";feedback.textContent="";sync();input.focus();});
  const sync=()=>{const empty=!input.value.trim();for(const b of [send,speak,clear])b.disabled=empty;clear.disabled=!input.value;};
  input.addEventListener("input",()=>{learnerReplyOpen=more.open;learnerReplyDraft=input.value;feedback.textContent="";sync();});sync();
  const actions=el("div",undefined,"learner-reply-actions");actions.append(speak,send,clear);
  more.append(label,input,actions,feedback);p.append(more);
 }else p.append(el("p","You can choose another activity now."),button("Choose another activity",learnerHome,"primary"));
 const support=el("div",undefined,"world-support");support.append(worldTile("Take a break",()=>{stopSpeech();learnerChat=learnerDialogue.transition(learnerChat,{type:"pause"});render();focusTitle();},"calm","mint"),worldTile("Leave conversation",learnerHome,"no","rose"));p.append(support);
}
