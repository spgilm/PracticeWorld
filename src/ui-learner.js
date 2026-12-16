/**
 * ui-learner.js — Focused learner entry and turn-by-turn role-labeled dialogue. Keep the first actions clear and optional tools progressively disclosed.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
"use strict";
// Focused learner entry: one action at a time, with explicit role and contextual replies.
function startLearnerPlay(){
 exploration=X.start("learner",Math.floor(Math.random()*4294967296));roomGame=newAvatarRoom("learner");
 guidedReturn=false;learnerPaused=false;learnerChat=null;mode="learner-hub";render();focusTitle();
}
function learnerHome(){learnerChat=null;learnerPaused=false;guidedReturn=false;mode="learner-hub";render();focusTitle();}
function renderLearnerHub(){
 const p=panel("Where would you like to go?");
 if(learnerPaused){p.append(el("p","Take your time. You can come back whenever you want."),button("Keep playing",()=>{learnerPaused=false;render();focusTitle();},"primary"),button("Stop playing",()=>{home();focusTitle();}));return;}
 p.classList.add("world-learner");p.append(worldWelcome(),el("p","You are playing as yourself. Choose one place or activity.","player-role"));
 const board=el("div",undefined,"grid visual-launcher learner-places");
 for(const [label,art,tone,action] of [["Visit the café","cafe","sun",()=>openLearnerChat("cafe")],["Talk with Morgan","talk","sky",()=>openLearnerChat("friend")],["Go bowling","bowling","lilac",()=>{guidedReturn=true;openPersonal("bowling");}]]){
  const b=worldTile(label,action,art,tone);b.dataset.scan="true";board.append(b);
 }
 const support=el("div",undefined,"world-support");support.append(worldTile("Take a break",()=>{learnerPaused=true;render();focusTitle();},"calm","mint"),worldTile("Stop playing",()=>{home();focusTitle();},"no","rose"));const freePlay=el("div",undefined,"world-play-grid");freePlay.append(worldTile("Make a café snack",openCafePlay,"cafe","sun"),worldTile("Grow a garden",()=>{guidedReturn=true;openPersonal("garden");},"calm","mint"));freePlay.append(worldTile("Go grocery shopping",()=>openMarketPlay("shop"),"town","sky"),worldTile("Play with a pet",()=>openMarketPlay("pet"),"home","lilac"));p.append(board,freePlay,support,button("Customize my avatar",openAvatarEditor),...manualScanControls(p));
 const stories=el("details",undefined,"learner-more");stories.append(el("summary","Try another story"),el("p","Choose a place to explore. You can change your mind or leave at any time."));
 const storyBoard=el("div",undefined,"world-play-grid");
 const outing=worldTile("My day in town",()=>openConnectedJourney("town-day"),"town","mint");outing.dataset.scan="true";storyBoard.append(outing);
 const groceries=worldTile("Shop and make a snack",()=>openConnectedJourney("grocery-day"),"cafe","sun");groceries.dataset.scan="true";storyBoard.append(groceries);
 const morning=worldTile("My morning at home",()=>openConnectedJourney("home-routine"),"home","mint");morning.dataset.scan="true";storyBoard.append(morning);
 const restaurant=worldTile("Go out for a meal",()=>openConnectedJourney("restaurant-day"),"cafe","sun");restaurant.dataset.scan="true";storyBoard.append(restaurant);
 const art=worldTile("Make a picture",()=>openConnectedJourney("art-day"),"play","lilac");art.dataset.scan="true";storyBoard.append(art);
 for(const [id,art,tone] of [["bus","town","sky"],["market","town","sun"],["library","talk","lilac"]]){
  const b=worldTile(learnerDialogue.scene(id).title,()=>openLearnerChat(id),art,tone);b.dataset.scan="true";storyBoard.append(b);
 }
 stories.querySelector("summary").dataset.scan="true";stories.append(storyBoard,...manualScanControls(storyBoard));p.append(stories);
 const more=el("details",undefined,"learner-more");more.append(el("summary","Want to explore more?"),el("p","The full town has more places and activities. You can return to this simple start from the main menu."),button("Explore full town",()=>{guidedReturn=false;mode="explore";render();focusTitle();}));const play=el("details",undefined,"learner-more");play.append(el("summary","More fun activities"));const games=el("div",undefined,"world-play-grid");for(const [label,kind,tone,action] of [["Picture matching","play","sky",()=>openRecreation("matching")],["Music studio","audio","lilac",()=>openRecreation("music")],["My apartment","home","mint",()=>openPersonal("apartment")],["Community events","town","sun",()=>openPersonal("festival")],["Town bus","town","sky",()=>openRecreation("transit")],["Photography walk","town","mint",()=>openRecreation("photo")],["Pet lounge","home","lilac",()=>openPersonal("pets")]]){const tile=worldTile(label,()=>{guidedReturn=true;action();},kind,tone);tile.dataset.scan="true";games.append(tile);}play.append(games,...manualScanControls(games));play.querySelector("summary").dataset.scan="true";p.append(play);p.append(more);
}
function openLearnerChat(id){learnerChat=learnerDialogue.start(id);mode="learner-chat";render();focusTitle();}
function renderLearnerChat(){
 const d=learnerDialogue.scene(learnerChat.id),n=learnerDialogue.current(learnerChat),p=panel(d.title);
 p.classList.add("world-conversation");p.append(el("p","You: "+d.player+"  ·  "+d.person+": "+d.other,"player-role"));
 if(learnerChat.lastChoice)p.append(el("p","You said: "+learnerChat.lastChoice,"player-turn"));
 const scene=el("div",undefined,"learner-chat-scene");
 const picture=d.person==="Morgan"?worldMorgan():characterIllustration(d.person,"listening");const portrait=el("div",undefined,"world-portrait");portrait.append(picture);const speech=el("div",undefined,"learner-speech");speech.dataset.character=d.person;
 speech.append(el("h3",d.person+" says:"),el("p",n.line,"reply"));
 const hear=button("Hear "+d.person,()=>practiceAudio.readAuthored(n.line,{character:d.person}),"character-audio");hear.dataset.explicitAudio="true";speech.append(hear);scene.append(portrait,speech);p.append(scene);
 const reply=(index)=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"choose",index});render();focusTitle();};
 if(learnerChat.paused){p.append(el("p","Take as much time as you need."),button("Keep talking",()=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"resume"});render();focusTitle();},"primary"),button("Leave conversation",learnerHome));return;}
 if(n.choices.length){
  p.append(el("h3","What would you like to say?"));
  const board=el("div",undefined,"learner-replies");
  for(const [i,[label]] of n.choices.entries()){const row=el("div",undefined,"spoken-choice"),speak=button("Hear reply "+(i+1),()=>practiceAudio.readAuthored(label),"choice-audio");speak.dataset.explicitAudio="true";speak.textContent="🔊";speak.setAttribute("aria-label","Hear reply "+(i+1));const b=button(label,()=>reply(i),"choice-response world-answer tone-"+["sky","mint","sun"][i%3]);b.dataset.scan="true";row.append(speak,b);board.append(row);}
  p.append(board,...manualScanControls(board));
  const more=el("details",undefined,"learner-more");more.append(el("summary","Use your own words (optional)"),el("p","This is a scripted practice conversation. Try one of the suggested replies or use the communication tools to speak your own words."));const input=el("input");input.maxLength=300;input.setAttribute("aria-label","Your own reply");const send=button("Send reply",()=>{const clean=v=>v.trim().toLowerCase().replace(/[’]/g,"'").replace(/[.!?,]+$/g,"");const i=n.choices.findIndex(c=>clean(c[0])===clean(input.value));if(i>=0)reply(i);else{input.value="";announce("Morgan may not understand that reply in this practice. You can choose a suggested reply or leave.");}});more.append(input,send);p.append(more);
 }else p.append(el("p","You can choose another activity now."),button("Choose another activity",learnerHome,"primary"),button("Try this story again",()=>openLearnerChat(learnerChat.id)));
 const support=el("div",undefined,"world-support");support.append(worldTile("Take a break",()=>{learnerChat=learnerDialogue.transition(learnerChat,{type:"pause"});render();focusTitle();},"calm","mint"),worldTile("Leave conversation",learnerHome,"no","rose"));p.append(support);
}
