// Scenario graph validation, immutable transitions and bounded communication composition.
(()=>{
const words=typeof module!=='undefined'?require('./data.js').words:globalThis.practiceWords;
// Depth-first traversal rejects cycles, invalid branches and unreachable nodes.
function validate(s){
 if(!s||!s.id||!s.nodes||!Object.hasOwn(s.nodes,s.start))throw Error("Invalid start");
 const seen=new Set(),active=new Set();
 function visit(id){if(active.has(id))throw Error("Cycle");if(seen.has(id))return;const n=s.nodes[id];if(!n||typeof n.text!=="string"||!n.text.trim())throw Error("Invalid node");active.add(id);
 if(n.end===true){if(n.choices?.length)throw Error("Terminal choices");}
 else{if(!Array.isArray(n.choices)||n.choices.length<2)throw Error("Missing choices");for(const c of n.choices){if(!c.label||!c.feedback||!Object.hasOwn(s.nodes,c.next))throw Error("Invalid choice");visit(c.next);}}
 active.delete(id);seen.add(id);}
 visit(s.start);if(seen.size!==Object.keys(s.nodes).length)throw Error("Unreachable node");return true;
}
function begin(s){validate(s);return {id:s.id,node:s.start,history:[]};}
// Copy the history so earlier state remains unchanged after a choice.
function select(s,state,index){if(state.id!==s.id||!Object.hasOwn(s.nodes,state.node))throw Error("Scenario mismatch");const n=s.nodes[state.node];if(n.end||!Number.isInteger(index)||index<0||index>=n.choices.length)throw Error("Invalid transition");const c=n.choices[index];return {id:s.id,node:c.next,history:[...state.history,{label:c.label,feedback:c.feedback}]};}
function compose(tokens,word){if(!Array.isArray(tokens)||tokens.length>=24||!words.includes(word)||tokens.some(t=>!words.includes(t)))throw Error("Invalid board input");return [...tokens,word];}
function reply(message){if(typeof message!=="string"||!message.trim()||message.length>600)throw Error("Invalid message");const t=message.toLowerCase().replace(/[’]/g,"'").trim();if(/\b(no|stop|not now|leave me alone)\b/.test(t))return {text:"Of course. I'll give you space. You don't need to respond.",paused:true};if(/\b(a break|more time|pause|rest)\b/.test(t))return {text:"Of course. Take the time you need. You can continue whenever you choose.",paused:true};if(/\b(help|show me|again|repeat|don't understand|clarify)\b/.test(t))return {text:"I can explain or show you another way. Let me know what works for you.",paused:false};if(/\bfinished\b/.test(t))return {text:"Thanks for letting me know. We can stop here.",paused:true};return {text:"Thank you for communicating with me. You can tell me more, change the subject or stop.",paused:false};}
const api={validate,begin,select,compose,reply};if(typeof module!=='undefined')module.exports=api;else globalThis.practiceEngine=api;

})();
