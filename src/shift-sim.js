/** Practice shift: one evening in a home for three people, from handoff to the end-of-shift note.
 * Pure data and scoring. Choices and notes are never stored; only a score summary is saved by the UI. */
const shiftSim=(()=>{
 "use strict";
 const people=["Rosa","Walt","Robin"];
 // Each step has exactly one choice marked good:true.
 const steps=[
  {id:"handoff",time:"3:00 PM",title:"Start of shift",setting:"office",cast:["Robin"],
   text:"You arrive for the evening shift at a home for Rosa, Walt and Robin. The day staff is about to leave. What do you do first?",
   choices:[
    {label:"Read the log and talk with the staff going off shift",good:true,feedback:"Good start. The log says Walt has a new dining plan today: chopped food, and someone sits with him."},
    {label:"Start making dinner right away",feedback:"Dinner can wait a few minutes. You missed the handoff, and the log says Walt’s dining plan changed today."},
    {label:"Check your phone messages",feedback:"Personal phone time comes later. The handoff is how you learn what changed today."}]},
  {id:"med-check",time:"4:00 PM",title:"Medication pass",setting:"home",cast:["Robin"],
   text:"Robin’s medication sheet says: Lisinopril 10 mg, 1 tablet by mouth at 4 PM. The pharmacy label on the card says 20 mg.",
   choices:[
    {label:"Don’t give it yet. Call the nurse or pharmacy the way your agency’s policy says, and write it down",good:true,feedback:"Right. When the label and the order don’t match, stop and check before giving anything."},
    {label:"Give it. The pharmacy label must be right",feedback:"Never give a medication when the label and the order don’t match. That could become a medication error."},
    {label:"Cut the tablet in half to make 10 mg",feedback:"Only change how a medication is given when a prescriber orders it and the label matches."}]},
  {id:"med-choice",time:"4:10 PM",title:"Saying no to medicine",setting:"home",cast:["Rosa"],
   text:"Rosa looks at her pills and says, “No. Not now.”",
   choices:[
    {label:"Respect her answer, offer again later the way her plan allows, and tell the nurse if she still says no",good:true,feedback:"Right. People can say no. Follow the plan, report it and write down exactly what she said."},
    {label:"Hide the pills in her pudding",feedback:"Hiding medicine in food without her consent and a prescriber’s order is never okay."},
    {label:"Tell her she can’t watch TV unless she takes them",feedback:"Threats are never okay. It’s Rosa’s right to say no."}]},
  {id:"dinner",time:"5:30 PM",title:"Dinner",setting:"kitchen",cast:["Walt"],
   text:"A coworker made spaghetti with whole meatballs. Walt’s new dining plan says chopped food, and someone sits with him.",
   choices:[
    {label:"Chop Walt’s meatballs the way his plan says, and sit with him while he eats",good:true,feedback:"Right. The dining plan applies to every meal, every time."},
    {label:"Let him eat them whole, just tonight",feedback:"Choking risk doesn’t take a night off. Follow the plan."},
    {label:"Wait to give Walt dinner until something new is cooked",feedback:"Walt shouldn’t wait to eat. Chopping his food makes this meal safe now."}]},
  {id:"incident",time:"7:15 PM",title:"A fall",setting:"home",cast:["Rosa"],
   text:"Rosa slips on the wet bathroom floor. She has a small cut on her left elbow and says, “I’m okay.”",
   choices:[
    {label:"Give first aid, check for other injuries, tell your supervisor and write an incident report",good:true,feedback:"Right. Even small injuries are reported the way your agency’s rules say."},
    {label:"Put on a bandage. It’s small, so no report",feedback:"Small injuries still need an incident report. Patterns of falls matter."},
    {label:"Tell Rosa to be more careful",feedback:"The wet floor caused the fall. Help Rosa, then report it and fix the hazard."}]},
  {id:"rights",time:"8:10 PM",title:"A phone call",setting:"home",cast:["Robin"],
   text:"Robin asks to call his brother. A sign in the office says “No calls after 8 PM.”",
   choices:[
    {label:"Help Robin make his call in private, and ask your supervisor about the sign",good:true,feedback:"Right. Phone calls are a right. A rights limit has to be in the person’s plan and approved, not on a sign."},
    {label:"Tell Robin it’s too late tonight",feedback:"A house sign can’t take away someone’s rights."},
    {label:"Call his brother for him and pass on a message",feedback:"Robin can speak for himself. Support his privacy."}]}
 ];
 const note={
  prompt:"Write your note about Rosa’s fall. Use only facts: what you saw and heard, the times, and what you did.",
  facts:["7:15 PM: Rosa slipped on the wet bathroom floor.","She had a small cut on her left elbow.","She said, “I’m okay.”","You cleaned the cut and put on a bandage.","You told your supervisor at 7:25 PM and wrote an incident report."]
 };

 /**
  * Score a finished shift.
  * @param {number[]} answers Choice index for each step, in order.
  * @returns {{right:number,total:number,missed:string[]}}
  */
 function score(answers){
  const list=Array.isArray(answers)?answers:[];
  const missed=steps.filter((step,i)=>!step.choices[list[i]]?.good).map(step=>step.title);
  return {right:steps.length-missed.length,total:steps.length,missed};
 }

 const api={people,steps,note,score};
 if(typeof module!=="undefined")module.exports=api;
 return api;
})();
