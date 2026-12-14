/**
 * adventures.js — Optional fictional everyday adventures. Each situation has explicit choices, reversible selection and voluntary skip/pause/exit.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(()=>{"use strict";
// Fictional, untimed practice adventures. No score, storage or participant identifiers.
const adventures=[
{id:"picnic",title:"Plan a park picnic",icon:"🧺",steps:[
{prompt:"You have a free afternoon. What would you like to do?",choices:[["Visit the park","A picnic can be a relaxing way to spend time outside."],["Invite a friend","You can ask a friend and respect their answer."],["Go on my own","Time on your own is a valid choice."]]},
{prompt:"What would you like to bring?",choices:[["Water and a snack","Water and a snack can help you feel comfortable."],["A book","A book can be a fun activity."],["Just myself","You can decide what you need."]]},
{prompt:"The park is louder than expected. What works for you?",choices:[["Find a quiet spot","You can choose a calmer place."],["Ask for help","Asking for help is a useful skill."],["Go home","Changing your plan is okay."]]}]},
{id:"market",title:"Visit the weekend market",icon:"🛍️",steps:[
{prompt:"You see a stall you like. How would you start?",choices:[["Say hello","A greeting can start a conversation."],["Point to an item","Pointing is a valid way to communicate."],["Look without talking","You can browse without speaking."]]},
{prompt:"You have five pretend dollars. An item costs seven. What could you do?",choices:[["Choose a cheaper item","Choosing within your budget keeps spending manageable."],["Save for another day","Waiting is a useful money skill."],["Ask about the price","You can ask for more information before deciding."]]},
{prompt:"The seller offers something you do not want.",choices:[["No, thank you","You can decline an offer."],["Shake my head","A clear gesture can express your choice."],["Leave the stall","You do not have to buy anything."]]}]},
{id:"library",title:"Find a new hobby",icon:"📚",steps:[
{prompt:"At the library, what would you like to explore?",choices:[["Music","Music can be a hobby you enjoy."],["Art","Art offers many ways to express yourself."],["Stories","Stories can help you explore new interests."]]},
{prompt:"You cannot find what you want.",choices:[["Ask the librarian","You can ask a person for help."],["Look at the signs","Signs can help you find your way."],["Try something else","Changing your mind is fine."]]},
{prompt:"Someone invites you to a group activity.",choices:[["Join the group","You can try a new activity if you want."],["Watch first","Observing is a way to learn."],["Decline","You decide whether to join."]]}]}
];
function get(id){const d=adventures.find(a=>a.id===id);if(!d)throw Error("Unknown adventure");return d;}
function start(id){get(id);return {id,index:0,history:[],feedback:null,paused:false,done:false};}
function transition(s,a){const d=get(s.id);if(a.type==="pause")return {...s,paused:true};if(a.type==="resume")return {...s,paused:false};if(s.paused)return s;if(a.type==="reset")return start(s.id);if(s.done)return s;if(a.type==="choose"){if(s.feedback!==null)return s;const c=d.steps[s.index].choices[a.index];if(!Number.isInteger(a.index)||!c)throw Error("Unknown choice");return {...s,feedback:c[1],history:[...s.history,{step:s.index,choice:a.index}]};}if(a.type==="change"){if(s.feedback===null)return s;return {...s,feedback:null,history:s.history.slice(0,-1)};}if(a.type==="next"){if(s.feedback===null)return s;return s.index===d.steps.length-1?{...s,done:true,feedback:null}:{...s,index:s.index+1,feedback:null};}if(a.type==="skip"){if(s.feedback!==null)return s;return s.index===d.steps.length-1?{...s,done:true}:{...s,index:s.index+1};}throw Error("Unknown action");}
const api={adventures,get,start,transition};if(typeof module!=="undefined")module.exports=api;else globalThis.adventureKit=api;
})();