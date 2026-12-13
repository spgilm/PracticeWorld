"use strict";
const E=globalThis.practiceEngine, screen=document.getElementById("screen"), status=document.getElementById("announcement");
let mode="home",scenario=null,state=null,context=null,tokens=[],typed="",response="",paused=false;
function el(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x;}
function button(label,fn,cls){const b=el("button",label,cls);b.type="button";b.addEventListener("click",fn);return b;}
function panel(title){screen.replaceChildren();const p=el("div",undefined,"panel"),h=el("h2",title);h.id="screen-title";h.tabIndex=-1;p.append(h);screen.append(p);return p;}
function focusTitle(){document.getElementById("screen-title").focus();}
function announce(t){status.textContent=t;}
function home(){mode="home";paused=false;tokens=[];typed="";response="";scenario=null;state=null;context=null;const p=panel("Choose a practice experience");p.append(el("h3","DSP Academy"));const g=el("div",undefined,"grid");for(const s of scenarios){const b=button(s.title,()=>{scenario=s;state=E.begin(s);mode="dsp";render();focusTitle();});b.append(el("small",s.tag));g.append(b);}p.append(g,el("h3","Workplace Communication Lab"),el("p","Use a practice board or your own words to communicate with fictional people."));const w=el("div",undefined,"grid");for(const c of contexts)w.append(button(c.title,()=>{context=c;mode="aac";tokens=[];typed="";response=c.prompt;render();focusTitle();}));p.append(w);announce("");}
function render(){if(paused){const p=panel("Practice paused");p.append(el("p",response||"Take as much time as you need. No response is required."),button("Resume when ready",()=>{paused=false;render();focusTitle();},"primary"),button("End practice",()=>{home();focusTitle();}));return;}if(mode==="home"){home();return;}if(mode==="dsp"){const n=scenario.nodes[state.node],p=panel(scenario.title);p.append(el("p",n.text));if(state.history.length)p.append(el("p",state.history.at(-1).feedback,"reply"));if(n.end){const list=el("ol");for(const h of state.history)list.append(el("li",h.label+" — "+h.feedback));p.append(el("h3","Optional reflection"),list,button("Replay",()=>{state=E.begin(scenario);render();focusTitle();}),button("Choose another scenario",()=>{home();focusTitle();}));}else{const g=el("div",undefined,"grid");n.choices.forEach((c,i)=>g.append(button(c.label,()=>{state=E.select(scenario,state,i);render();focusTitle();})));p.append(g);}return;}
const p=panel(context.title+" · Communication Lab");p.append(el("h3",context.speaker),el("p",response,"reply"),el("p","Choose words, type your own message, or pause. No communication is graded."));
const msg=el("p",tokens.join(" ")||"Your message is empty.","message");msg.setAttribute("aria-live","polite");p.append(msg);const board=el("div",undefined,"board");
for(const word of words)board.append(button(word,()=>{try{tokens=E.compose(tokens,word);msg.textContent=tokens.join(" ");sync();}catch{announce("Message board is full. You can send, undo or clear.");}}));p.append(board);
const label=el("label","Your own words (optional)");label.htmlFor="typed";const field=el("textarea");field.id="typed";field.rows=2;field.maxLength=300;field.value=typed;field.addEventListener("input",()=>{typed=field.value;sync();});p.append(label,field);
const full=()=>[tokens.join(" "),typed.trim()].filter(Boolean).join(" ");
const actions=el("div",undefined,"actions");
const undo=button("Undo word",()=>{tokens=tokens.slice(0,-1);msg.textContent=tokens.join(" ")||"Your message is empty.";sync();});
const clear=button("Clear",()=>{tokens=[];typed="";field.value="";msg.textContent="Your message is empty.";sync();});
const send=button("Communicate",()=>{try{const next=E.reply(full());response=next.text;tokens=[];typed="";paused=next.paused;render();focusTitle();announce(response);}catch{announce("Please shorten the message.");}},"primary");
const speak=button("Speak message",()=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(full()));}else announce("Speech is unavailable in this browser.");});
function sync(){undo.disabled=!tokens.length;send.disabled=!full()||full().length>600;speak.disabled=send.disabled;}
actions.append(undo,clear,speak,send);p.append(actions);sync();
}
document.getElementById("home").addEventListener("click",()=>{home();focusTitle();});
document.getElementById("pause").addEventListener("click",()=>{if(mode==="home"){announce("Choose a scenario whenever you're ready.");return;}paused=true;if(mode==="aac")response="Of course. Take as much time as you need.";if("speechSynthesis" in window)window.speechSynthesis.cancel();render();focusTitle();});
document.getElementById("large").addEventListener("change",e=>document.body.classList.toggle("large",e.target.checked));
home();