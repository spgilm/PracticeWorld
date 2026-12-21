/** ui-talk.js — Talking and connecting: conversations, pretend phone and video calls, texting,
 * the TownSquare social app, tone of voice, self-advocacy cards, the talk board and the practice partner. */

/** Plays an engine script as a chat: their lines on the left, your choices on the right.
 * opts: {bubbles: element, onEnd(path), sideNote(node)} */
function chatPlayer(box,script,opts={}) {
  const E=practiceEngine;
  const log=el("ol",undefined,"chat-log"); log.setAttribute("aria-live","polite");
  const cue=el("p",undefined,"chat-cue");
  const actions=el("div",undefined,"lesson-choices");
  box.replaceChildren(log,cue,actions);
  let state=E.begin(script);
  const bubble=(who,text,mine)=>{ const li=el("li",undefined,"chat-bubble "+(mine?"is-mine":"is-theirs")); li.append(el("strong",mine?"You":who),el("span",text)); log.append(li); li.scrollIntoView?.({block:"nearest"}); };
  function show() {
    const node=script.nodes[state.node];
    if(node.speaker&&node.speaker!=="Narrator") bubble(node.speaker,node.text,false); else bubble("",node.text,false), log.lastChild.classList.add("is-note");
    cue.textContent=node.cue||"";
    actions.replaceChildren();
    if(node.end){ opts.onEnd?.(state); return; }
    node.choices.forEach((c,i)=>actions.append(button(c.label,()=>{ bubble("You",c.label,true); state=E.select(script,state,i); const said=state.history.at(-1).feedback; if(said) bubble(script.nodes[state.node].speaker&&script.nodes[state.node].speaker!=="Narrator"?script.nodes[state.node].speaker:(script.cast?.[0]||""),said,false); show(); actions.querySelector("button")?.focus(); },"lesson-answer")));
    if(opts.readAloud) practiceAudio.readText(node.text);
  }
  show();
  return {restart:()=>chatPlayer(box,script,opts)};
}
/** "Conversation map": the path you took, as a numbered list. */
function conversationMap(state){ const ol=el("ol",undefined,"convo-map"); state.history.forEach(h=>ol.append(el("li",h.label))); const box=el("section",undefined,"convo-map-box"); box.append(el("h4","Conversation map"),ol); return box; }

function openConversation(id){
  const dialog=dayWorkspace.open("Conversations");
  dialog.classList.add("lessons","conversations");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div"); dialog.append(page);
  function list(){
    page.replaceChildren(el("p","Longer talks with turns. Watch for cues like “Your turn” and “They changed the topic”.","vs-note"));
    const grid=el("div",undefined,"lesson-choices");
    for(const c of conversations.list) grid.append(button(c.title,()=>play(c),"lesson-entry"));
    page.append(grid); page.querySelector("button")?.focus();
  }
  function play(c){
    const stage=el("div",undefined,"chat-stage"), chat=el("div");
    stage.append(sceneWithPeople(c.setting,"role-scene",c.cast));
    page.replaceChildren(el("h3",c.title),stage,chat,button("Back to conversations",list));
    chatPlayer(chat,c,{onEnd:state=>{ chat.append(conversationMap(state),button("Try it again",()=>play(c))); globalThis.practiceEvents?.emit("story-ended",{id:c.id,group:"friends"}); }});
  }
  const pick=id&&conversations.find(id);
  pick?play(pick):list();
}

/** A phone frame used by calls, texting and the social app. */
function phoneFrame(title){ const frame=el("div",undefined,"phone-frame"); const top=el("div",undefined,"phone-top"); top.append(el("span","9:41"),el("strong",title),el("span","🔋")); const screen=el("div",undefined,"phone-screen"); frame.append(top,screen); return {frame,screen}; }

function openPhoneCalls(id){
  const dialog=dayWorkspace.open("Phone calls");
  dialog.classList.add("lessons","phone-calls");
  dialog.addEventListener("close",()=>{ stopSpeech(); globalThis.soundFx?.stopAmbient?.(); },{once:true});
  const page=el("div"); dialog.append(page);
  function list(){
    const grid=el("div",undefined,"lesson-choices");
    for(const c of phoneSims.calls) grid.append(button((c.incoming?"📲 ":"📞 ")+c.title,()=>start(c),"lesson-entry"));
    page.replaceChildren(el("p","Practice answering, making and finishing calls. Lines are shown as captions and can be read aloud.","vs-note"),grid);
  }
  function start(c){
    const {frame,screen}=phoneFrame(c.caller);
    page.replaceChildren(frame,button("Back to calls",list));
    if(!c.incoming){ talk(c,screen); return; }
    screen.replaceChildren(el("p","Incoming call","phone-ringing"),el("p",c.caller,"phone-caller"));
    const row=el("div",undefined,"phone-buttons");
    row.append(button("Answer",()=>talk(c,screen),"phone-answer"),button("Decline",()=>voicemail(c,screen),"phone-decline"));
    screen.append(row);
    globalThis.soundFx?.play?.("ring");
    announce("Your phone is ringing: "+c.caller+".");
    row.querySelector("button").focus();
  }
  function voicemail(c,screen){
    screen.replaceChildren(el("p","Voicemail","phone-ringing"),el("p","“"+c.voicemail+"”","phone-voicemail"));
    const row=el("div",undefined,"phone-buttons");
    row.append(button("Play it aloud",()=>practiceAudio.readText(c.voicemail)),button("Call back",()=>talk(c,screen),"phone-answer"));
    screen.append(row); announce("New voicemail from "+c.caller+".");
  }
  function talk(c,screen){
    const box=el("div"); screen.replaceChildren(el("p",c.incoming?"On a call":"Calling…","phone-ringing"),box);
    chatPlayer(box,c,{onEnd:state=>{ box.append(conversationMap(state),button("Try this call again",()=>start(c))); globalThis.practiceEvents?.emit("story-ended",{id:c.id,group:"people"}); }});
  }
  const pick=id&&phoneSims.calls.find(c=>c.id===id);
  pick?start(pick):list();
}

function openVideoCall(id){
  const dialog=dayWorkspace.open("Video calls");
  dialog.classList.add("lessons","video-calls");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div"); dialog.append(page);
  function list(){
    const grid=el("div",undefined,"lesson-choices");
    for(const v of phoneSims.videos) grid.append(button(v.title,()=>call(v),"lesson-entry"));
    page.replaceChildren(el("p","Practice muting, the camera, raising your hand and saying goodbye. The camera is pretend: nothing is turned on.","vs-note"),grid);
  }
  function call(v){
    let muted=true, camera=false, hand=false;
    const tiles=el("div",undefined,"video-tiles");
    const order=el("ol",undefined,"speaking-order"); order.setAttribute("aria-label","Speaking order");
    const draw=()=>{
      tiles.replaceChildren(...v.cast.map(n=>{ const t=el("figure",undefined,"video-tile"); t.append(sceneWithPeople("office","video-face",[n]),el("figcaption",n)); return t; }));
      const me=el("figure",undefined,"video-tile is-me"+(camera?"":" camera-off")); me.dataset.muted=String(muted);
      me.append(camera?sceneWithPeople("home","video-face",["Player"]):el("span","📷 Camera off","video-off"),el("figcaption",(muted?"🔇 ":"🎙️ ")+"You"+(hand?" ✋":"")));
      tiles.append(me);
      order.replaceChildren(...(hand?[el("li","You")]:[]));
      mute.textContent=muted?"Unmute":"Mute"; mute.setAttribute("aria-pressed",String(muted));
      cam.textContent=camera?"Turn camera off":"Turn camera on"; cam.setAttribute("aria-pressed",String(camera));
      raise.textContent=hand?"Lower hand":"Raise hand"; raise.setAttribute("aria-pressed",String(hand));
    };
    const mute=button("",()=>{ muted=!muted; draw(); announce(muted?"You are muted.":"You are unmuted."); },"video-mute");
    const cam=button("",()=>{ camera=!camera; draw(); announce(camera?"Pretend camera on.":"Camera off."); },"video-camera");
    const raise=button("",()=>{ hand=!hand; draw(); announce(hand?"Hand raised. You're in the speaking order.":"Hand lowered."); },"video-hand");
    const leave=button("Leave the call",()=>{ announce("You left the call. Say goodbye first next time, if you can."); list(); },"video-leave");
    const controls=el("div",undefined,"video-controls"); controls.append(mute,cam,raise,leave);
    const chat=el("div");
    page.replaceChildren(el("h3",v.title),tiles,controls,el("h4","Speaking order"),order,chat);
    draw();
    chatPlayer(chat,v,{onEnd:state=>{ chat.append(conversationMap(state),button("Back to video calls",list)); globalThis.practiceEvents?.emit("story-ended",{id:v.id,group:"people"}); }});
  }
  const pick=id&&phoneSims.videos.find(v=>v.id===id);
  pick?call(pick):list();
}

function openTexting(id){
  const dialog=dayWorkspace.open("Texting");
  dialog.classList.add("lessons","texting");
  const page=el("div"); dialog.append(page);
  const deleted=new Set();
  function inbox(){
    const {frame,screen}=phoneFrame("Messages");
    const list=el("ul",undefined,"text-threads");
    for(const t of phoneSims.texts.filter(x=>!deleted.has(x.id))){ const li=el("li"); const b=button("",()=>thread(t),"text-thread"); b.append(el("strong",t.title+(t.scam?" ⚠️":"")),el("span",t.nodes[t.start].text)); li.append(b); list.append(li); }
    screen.append(list);
    const emoji=el("details",undefined,"emoji-cards"); emoji.append(el("summary","What emoji mean"));
    const ul=el("ul"); for(const [e,m] of phoneSims.emojiCards) ul.append(el("li",e+"  "+m)); emoji.append(ul);
    page.replaceChildren(el("p","It's okay not to reply right away. Unknown numbers with links are often scams.","vs-note"),frame,emoji);
  }
  function thread(t){
    const {frame,screen}=phoneFrame(t.title);
    const box=el("div"); screen.append(box);
    page.replaceChildren(frame,button("Back to messages",inbox));
    chatPlayer(box,t,{onEnd:state=>{
      box.append(conversationMap(state));
      if(t.scam) box.append(button("Delete and report this text",()=>{ deleted.add(t.id); announce("Deleted and reported. Don't tap links, and tell someone you trust."); inbox(); },"text-delete"));
      globalThis.practiceEvents?.emit("story-ended",{id:t.id,group:"people"});
    }});
  }
  const pick=id&&phoneSims.texts.find(t=>t.id===id);
  pick?thread(pick):inbox();
}

function openSocialSim(id){
  const dialog=dayWorkspace.open("TownSquare (pretend social app)");
  dialog.classList.add("lessons","social-sim");
  const page=el("div"); dialog.append(page);
  function feed(){
    const {frame,screen}=phoneFrame("TownSquare");
    const list=el("div",undefined,"lesson-choices");
    for(const s of phoneSims.social) list.append(button(s.title,()=>play(s),"lesson-entry"));
    screen.append(el("p","A pretend app for practice. Nothing here is real or posted anywhere.","vs-note"),list);
    page.replaceChildren(frame);
  }
  function play(s){
    const {frame,screen}=phoneFrame("TownSquare");
    const box=el("div"); screen.append(el("h3",s.title),box);
    page.replaceChildren(frame,button("Back to the feed",feed));
    chatPlayer(box,s,{onEnd:state=>{ box.append(conversationMap(state)); globalThis.practiceEvents?.emit("story-ended",{id:s.id,group:"people"}); }});
  }
  const pick=id&&phoneSims.social.find(s=>s.id===id);
  pick?play(pick):feed();
}

function openToneGame(){
  const dialog=dayWorkspace.open("Tone of voice");
  dialog.classList.add("lessons","tone-game");
  dialog.addEventListener("close",stopSpeech,{once:true});
  const page=el("div"); dialog.append(page);
  let i=0;
  function show(){
    const item=toneGame.items[i%toneGame.items.length];
    const face=characterIllustration(item.who,"listening"); setExpression(face,item.face); face.classList.add("tone-face");
    const result=el("p",undefined,"tone-result"); result.setAttribute("role","status");
    const say=()=>{ try { const u=new SpeechSynthesisUtterance(item.text); u.rate=item.rate; u.pitch=item.pitch; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* captions still work */ } };
    const picks=el("div",undefined,"lesson-choices");
    for(const [key,t] of Object.entries(toneGame.tones)) picks.append(button(t.label,()=>{ const r=toneGame.check(item,key); result.textContent=r.message; if(r.ok) next.hidden=false; },"lesson-answer"));
    const next=button("Next",()=>{ i++; show(); },"vs-primary"); next.hidden=true;
    page.replaceChildren(el("h3",item.who+" says: “"+item.text+"”"),face,el("p","Caption: "+item.caption,"tone-caption"),button("Hear it",say),el("p","How did they mean it?","vs-note"),picks,result,next);
  }
  show();
}

function openAdvocacyCards(){
  const dialog=dayWorkspace.open("Speak-up cards");
  dialog.classList.add("lessons","advocacy-cards");
  const page=el("div"); dialog.append(page);
  function grid(){
    const favs=advocacyCards.loadFavorites();
    const only=el("label","Show favorites first"), box=el("input"); box.type="checkbox"; box.checked=true; only.prepend(box);
    const list=el("div",undefined,"advocacy-grid");
    const ordered=[...advocacyCards.cards.filter(c=>favs.includes(c.id)),...advocacyCards.cards.filter(c=>!favs.includes(c.id))];
    for(const c of ordered){
      const card=el("article",undefined,"advocacy-card"+(favs.includes(c.id)?" is-fav":""));
      const star=button(favs.includes(c.id)?"★ Favorite":"☆ Favorite",()=>{ advocacyCards.saveFavorites(favs.includes(c.id)?favs.filter(x=>x!==c.id):[...favs,c.id]); grid(); },"advocacy-fav");
      star.setAttribute("aria-pressed",String(favs.includes(c.id))); star.setAttribute("aria-label","Favorite: "+c.text);
      card.append(el("span",c.pic,"advocacy-pic"),el("strong",c.text),button("Show big",()=>big(c),"advocacy-show"),star);
      card.querySelector(".advocacy-show").setAttribute("aria-label","Show big: "+c.text);
      list.append(card);
    }
    page.replaceChildren(el("p","Show a card to someone, or have it read aloud. Print your favorites for your wallet.","vs-note"),list,
      button("Print my favorite cards",()=>{ const picks=advocacyCards.cards.filter(c=>advocacyCards.loadFavorites().includes(c.id)); const sheet=el("div",undefined,"advocacy-print"); for(const c of (picks.length?picks:advocacyCards.cards.slice(0,8))){ const w=el("div",undefined,"wallet-card"); w.append(el("span",c.pic),el("strong",c.text)); sheet.append(w); } printSheet("Speak-up cards",[sheet]); }));
  }
  function big(c){
    const view=el("div",undefined,"advocacy-big");
    view.append(el("span",c.pic,"advocacy-big-pic"),el("p",c.text,"advocacy-big-text"));
    page.replaceChildren(view,button("Read aloud",()=>practiceAudio.readText(c.text)),button("Back to all cards",grid));
    practiceAudio.readText(c.text);
  }
  grid();
}

function openTalkBoard(){
  const A=aacBoards;
  const dialog=dayWorkspace.open("Talk board");
  dialog.classList.add("talk-board");
  const bar=el("div",undefined,"talk-message"); bar.setAttribute("role","status"); bar.setAttribute("aria-label","Message");
  let words=[];
  const tools=el("div",undefined,"day-actions");
  const speakAll=button("Say it",()=>{ const s=A.sentence(words); if(s) practiceAudio.readText(s); }),clear=button("Clear",()=>{ words=[]; draw(); }),back=button("Delete last word",()=>{ words.pop(); draw(); });
  tools.append(speakAll,back,clear);
  const tabs=el("div"); const body=el("div");
  dialog.append(bar,tools,tabs,body);
  const draw=()=>{ bar.textContent=words.length?A.sentence(words):"Tap words to build a message."; };
  const tap=text=>{ words.push(text); draw(); practiceAudio.readText(text); };
  function gridOf(cells){
    const grid=el("div",undefined,"talk-grid"); grid.setAttribute("role","toolbar"); grid.setAttribute("aria-label","Words");
    cells.forEach((c,i)=>{ const b=button("",()=>tap(c.text),"talk-cell"); b.style.setProperty("--cell",c.color||"#fff"); b.append(el("span",c.pic,"talk-pic"),el("span",c.text)); b.tabIndex=i===0?0:-1; b.dataset.i=i; grid.append(b); });
    grid.addEventListener("keydown",e=>{
      const cols=Math.max(1,Math.round(grid.clientWidth/(grid.firstChild?.clientWidth||100)))||6;
      const i=Number(e.target.dataset.i), move={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];
      if(move===undefined) return; e.preventDefault();
      const next=grid.children[Math.min(grid.children.length-1,Math.max(0,i+move))];
      for(const b of grid.children) b.tabIndex=-1; next.tabIndex=0; next.focus();
    });
    return grid;
  }
  function show(key){
    if(key==="core"){ const legend=el("ul",undefined,"talk-legend"); for(const [,[label,color]] of Object.entries(A.types)){ const li=el("li",label); li.style.setProperty("--cell",color); legend.append(li); }
      body.replaceChildren(legend,gridOf(A.core.map(w=>({text:w.word,pic:w.pic,color:A.types[w.type][1]})))); }
    else if(key==="mine") mine();
    else body.replaceChildren(gridOf(A.phrases[key].items.map(p=>({text:p.text,pic:p.pic,color:"#fff"}))));
  }
  function mine(){
    const boards=A.load(), box=el("div");
    for(const b of boards){ box.append(el("h4",b.name),gridOf(b.cells.map(c=>({text:c.text,pic:c.pic,color:"#fff"})))); }
    const form=el("details",undefined,"talk-make"); form.append(el("summary","Make my own board"));
    const name=el("input"); name.id="board-name"; name.maxLength=30; const nl=el("label","Board name","vs-field"); nl.append(name);
    const cells=el("textarea"); cells.id="board-cells"; cells.rows=5; const cl=el("label","One word or phrase per line (start with an emoji if you like)","vs-field"); cl.append(cells);
    form.append(nl,cl,button("Save board",()=>{ const list=cells.value.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{ const m=l.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u); return m?{pic:m[1],text:m[2]}:{pic:"⭐",text:l}; });
      A.save([...A.load(),{name:name.value,cells:list}]); announce("Board saved."); mine(); },"vs-primary"));
    body.replaceChildren(box,form);
  }
  tabs.append(pageChoices("Boards",[["core","Core words"],...Object.entries(A.phrases).map(([k,v])=>[k,v.title]),["mine","My boards"]],"core",show));
  draw();
}

function openAIPartner(){
  const P=aiPartner;
  const dialog=dayWorkspace.open("Practice partner");
  dialog.classList.add("lessons","ai-partner");
  const label=el("p","This is a computer practice partner, not a person. It runs only on this device, and the chat is not saved.","ai-label");
  dialog.append(label);
  if(!P.supported()){
    dialog.append(el("p","This device can't run the practice partner. Here are practice conversations instead.","vs-note"),button("Open practice conversations",()=>{ dialog.close(); openConversation(); },"vs-primary"));
    return;
  }
  const page=el("div"); dialog.append(page);
  let engine=null;
  const scenes=el("div",undefined,"lesson-choices");
  for(const [id,s] of Object.entries(P.scenes)) scenes.append(button(s.title,()=>ready(id),"lesson-entry"));
  page.append(el("h3","Pick a scene"),scenes);
  async function ready(sceneId){
    if(engine) return chat(sceneId);
    const status=el("p","The first time, the partner needs a one-time download of about 300 MB from free public servers. Use Wi-Fi.","vs-note"); status.setAttribute("role","status");
    page.replaceChildren(status,button("Download and start",async()=>{
      try {
        status.textContent="Downloading… this can take a few minutes.";
        const webllm=await import("https://esm.run/@mlc-ai/web-llm");
        engine=await webllm.CreateMLCEngine(P.MODEL,{initProgressCallback:p=>{ status.textContent="Downloading… "+Math.round((p.progress||0)*100)+"%"; }});
        chat(sceneId);
      } catch { status.textContent="The partner couldn't start on this device. Try the practice conversations instead."; page.append(button("Open practice conversations",()=>{ dialog.close(); openConversation(); })); }
    },"vs-primary"),button("Not now",()=>dialog.close()));
  }
  function chat(sceneId){
    const s=P.scenes[sceneId], history=[{role:"system",content:P.buildPrompt(sceneId)},{role:"assistant",content:s.opener}];
    const log=el("ol",undefined,"chat-log"); log.setAttribute("aria-live","polite");
    const add=(who,text,mine)=>{ const li=el("li",undefined,"chat-bubble "+(mine?"is-mine":"is-theirs")); li.append(el("strong",who),el("span",text)); log.append(li); };
    add("Partner",s.opener,false);
    const input=el("input"); input.id="partner-input"; input.maxLength=200; const field=el("label","Say something","vs-field"); field.append(input);
    const send=button("Send",async()=>{
      const text=input.value.trim(); if(!text) return;
      if(!P.canTalk(history)){ add("Partner","That's the end of this practice. Nice work!",false); send.disabled=true; return; }
      add("You",text,true); input.value=""; history.push({role:"user",content:text});
      try { const r=await engine.chat.completions.create({messages:history,max_tokens:80,temperature:.6}); const out=P.filterReply(r.choices?.[0]?.message?.content,sceneId); history.push({role:"assistant",content:out.text}); add("Partner",out.text,false); practiceAudio.readText(out.text); }
      catch { add("Partner","Sorry, something went wrong. Let's try again.",false); }
    },"vs-primary");
    page.replaceChildren(el("h3",s.title),log,field,send,button("Stop",()=>{ history.length=0; dialog.close(); },"ai-stop"));
    input.focus();
  }
}

// The practice partner is off until a supporter turns it on; the switch hides while setup is locked.
const aiPartnerSwitch=practiceSettings.flag("practiceworld.ai-partner.v1",false);
practiceSettings.register({id:"ai-partner",label:"Computer practice partner (supporter setting)",type:"toggle",lockable:true,get:aiPartnerSwitch.get,set:aiPartnerSwitch.set});
for(const [id,label,icon,tone,open] of [["conversations","Conversations","talk","sky",()=>openConversation()],["phone","Phone calls","help","mint",()=>openPhoneCalls()],["video","Video calls","sound","lilac",()=>openVideoCall()],
  ["texting","Texting","note","sun",()=>openTexting()],["social","TownSquare (pretend social app)","town","rose",()=>openSocialSim()],["tone","Tone of voice","sound","sky",()=>openToneGame()],
  ["advocacy","Speak-up cards","yes","mint",()=>openAdvocacyCards()],["talk-board","Talk board","talk","sun",()=>openTalkBoard()]]) playCorner.register({id,label,icon,tone,open});
playCorner.register({id:"ai-partner",label:"Practice partner",icon:"talk",tone:"lilac",open:()=>{ if(aiPartnerSwitch.get()) openAIPartner(); else { openConversation(); announce("The practice partner is off. A supporter can turn it on in Play preferences. Here are practice conversations instead."); } }});
