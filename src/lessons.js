/** Fictional practice only. Each step has a situation, two responses, the best
 * response index and a teaching point that is also shown on retry. */
const practiceLessons = (() => {
  "use strict";
  const references = {
    access:["ASHA · Communication supports","https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/"],
    ethics:["NADSP · Code of ethics","https://nadsp.org/resources/the-nadsp-code-of-ethics/"],
    call:["National 911 Program","https://www.911.gov/calling-911/"],
    child:["Red Cross · Child and baby CPR","https://www.redcross.org/take-a-class/cpr/performing-cpr/child-baby-cpr"],
    cpr:["American Heart Association · Adult basic life support","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support"],
    aed:["Red Cross · AED steps","https://www.redcross.org/take-a-class/aed/using-an-aed/aed-steps"],
    bleeding:["Red Cross · Life-threatening bleeding","https://www.redcross.org/take-a-class/resources/learn-first-aid/bleeding-life-threatening-external"],
    seizure:["CDC · Seizure first aid","https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html"]
  };
  const student=[
    {title:"Ask for a break",art:"calm",steps:[
      ["The lunchroom is loud. You want quiet. What can you say or show?",["I want music","I need quiet"],1,"You can speak, point or use Sensory in Communication tools."],
      ["You are still taking a break. Someone asks if you are ready. You need more time.",["I need more time","I am ready"],0,"You can ask for more time. You decide when you feel ready."]]},
    {title:"My body, my choice",art:"talk",steps:[
      ["A friend asks for a hug. You want to wave instead.",["No thanks. I will wave.","I have to hug them."],0,"You choose how to say hello. You can also say no."],
      ["You ask to hold hands. Your friend says no. What now?",["Hold their hand anyway","Give them space"],1,"Your friend gets to choose too. You can still talk or wave."]]},
    {title:"Pay for a snack",art:"cafe",steps:[
      ["You have $5. Which snack can you buy with that money?",["A $6 sandwich","A $3 muffin"],1,"Three dollars is less than five dollars."],
      ["You pay $5 for the $3 muffin. How much should you get back?",["$2","$3"],0,"Count up from 3 to 5. Four, five. That is two dollars."]]},
    {title:"Get emergency help",art:"home",refs:["call"],steps:[
      ["Practice only. A person falls and will not wake up. You are safe in the U.S. What do you do?",["Call 911 or get someone to call now","Wait until tomorrow"],0,"Get help right away. This game cannot call anyone. Never call 911 to practice."],
      ["The helper asks where you are. You are at the library entrance. What will help them find you?",["My favorite book","The library name, address and entrance"],1,"Tell them where you are and what happened. Stay on the line and follow their directions."]]}
  ];
  const staff=[
    {title:"Communication and autonomy",art:"talk",refs:["access","ethics"],steps:[
      ["A student with IDD uses a communication device. Their aide is nearby. Who do you ask about lunch?",["Ask the aide to choose","Ask the student directly and allow response time"],1,"Keep the device within reach. Use the student's preferred communication method and allow time to compose a reply."],
      ["The student selects neither meal. What next?",["Acknowledge the refusal and explore another option","Choose the first meal for them"],0,"Offer a way to say something else. Confirm your interpretation without requiring speech."],
      ["A student is learning to pack a bag. They pause after the first step.",["Finish packing for them","Wait, then offer a picture cue if wanted"],1,"Break the task into steps. Follow the student's support plan and reduce prompts as independence grows."]]},
    {title:"Sensory support and privacy",art:"calm",refs:["ethics"],steps:[
      ["A student covers their ears during an assembly. There is no immediate danger.",["Offer a quieter place and ask what helps","Insist they finish the assembly"],0,"Reduce demands, allow space and offer choices from the person's plan. Avoid assuming the cause."],
      ["A coworker asks about the incident in a crowded hallway.",["Give the full history here","Move to a private space and verify their role"],1,"Use approved channels. Share only what authorized people need for support."],
      ["Which entry separates observation from interpretation?",["Covered ears and selected Quiet on the board","Was trying to avoid work"],0,"Describe observable events and attribute the student's own message. Avoid guessing intent."]]},
    {title:"Adult CPR and AED",art:"home",refs:["cpr","aed"],emergency:true,steps:[
      ["The scene is safe. An adult suddenly collapses, is unresponsive and only gasps. Another worker is beside you.",["Wait for regular breathing","Send them to call 911 and get an AED while you start CPR"],1,"Gasping is abnormal. If alone with a phone, call 911 on speaker and start CPR immediately. Follow dispatcher guidance."],
      ["For this witnessed adult collapse, what can a bystander without CPR training do?",["Push hard and fast in the center of the chest","Wait for the AED before starting"],0,"Give hands-only CPR at 100–120 compressions per minute. Let the chest rise fully between pushes. Trained rescuers should use their CPR training, including breaths."],
      ["An automated external defibrillator (AED) arrives. What should the team do?",["Keep it packed until EMS arrives","Turn it on, place pads as shown and follow prompts"],1,"Keep everyone clear during analysis and any shock. Immediately resume CPR after a shock or a no-shock prompt unless signs of life return or responders take over."]]},
    {title:"Child CPR awareness",art:"home",refs:["child"],emergency:true,steps:[
      ["A child is unresponsive and not breathing normally. The area is safe. You are trained in child CPR and another adult is nearby.",["Send them to call 911 and get an AED while you start child CPR","Wait for the school nurse to arrive"],0,"Start care immediately. Use the AED as soon as available and follow its prompts and dispatcher instructions."],
      ["You are the only rescuer giving CPR to this child. What should your trained response include?",["Only breaths","Chest compressions and breaths"],1,"For a single trained rescuer, give 30 compressions and 2 breaths per cycle. If unable to give breaths, give compressions and follow the dispatcher. Practice child and infant techniques with an instructor."]]},
    {title:"First aid for bleeding",art:"home",refs:["bleeding"],emergency:true,steps:[
      ["The area is safe. Blood is pooling rapidly from an arm wound. A colleague is present.",["Have them call 911 and bring the bleeding kit now","Complete the incident form first"],0,"Life-threatening bleeding needs immediate help. Use gloves or a barrier if available and begin care without delay."],
      ["There is no embedded object. You have gauze. What do you do while help is coming?",["Lift the gauze often to check","Maintain firm direct pressure on the wound"],1,"Keep pressure until bleeding stops, a tourniquet controls it or help takes over. For life-threatening limb bleeding use a tourniquet if trained and available."]]},
    {title:"Seizure first aid",art:"calm",refs:["seizure"],emergency:true,steps:[
      ["A student is having a convulsive seizure on the floor. What protects them?",["Hold their arms still","Time it, clear hazards and cushion their head"],1,"Stay nearby. Gently turn them onto their side if possible. Never restrain them or put anything in their mouth. Follow their seizure action plan."],
      ["This is the student's first known seizure. Should you wait five minutes to call 911?",["No. Call 911 now.","Yes. Always wait."],0,"Call immediately for a first seizure, injury, seizure in water, trouble breathing or waking, or another seizure soon after. Also call for a seizure lasting over five minutes. Follow any earlier emergency steps in the plan."]]}
  ];
  return {student,staff,references};
})();
if(typeof module!=="undefined") module.exports=practiceLessons;
