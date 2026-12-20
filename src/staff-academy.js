/** Staff academy: short courses for direct support professionals working with people with IDD.
 * Each course has key points, a branching practice scene and a quick check. State rules live in a
 * separate layer (Massachusetts first) so other states can be added without rewriting courses.
 * Training practice only; not a certification and not legal advice. Facts checked December 2026. */
const staffAcademy=(()=>{
 "use strict";
 const sources={
  cppd:["CPPD (formerly DPPC) · How to file a report","https://www.mass.gov/info-details/how-to-file-a-report-of-abuse-or-neglect"],
  cppdHome:["Commission for the Protection of Persons with Disabilities","https://cppdmass.gov/"],
  aps:["Mass.gov · Mandated reporters of abuse in adults 60+","https://www.mass.gov/info-details/who-is-a-mandated-reporter-of-elder-abuse"],
  dcf:["Mass.gov · Report child abuse or neglect as a mandated reporter","https://mass.gov/how-to/report-child-abuse-or-neglect-as-a-mandated-reporter"],
  dds13:["115 CMR 13.00 · DDS incident reporting","https://www.mass.gov/regulations/115-CMR-13-incident-reporting"],
  map:["Mass.gov · Become MAP certified","https://www.mass.gov/info-details/become-map-certified"],
  nadsp:["NADSP · Code of ethics","https://nadsp.org/resources/the-nadsp-code-of-ethics/"],
  asha:["ASHA · Augmentative and alternative communication","https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/"],
  unitedspinal:["United Spinal · Top 10 disability etiquette tips","https://unitedspinal.org/top-10-disability-etiquette/"],
  riQA:["RI BHDDH · Reporting abuse (developmental disabilities)","https://bhddh.ri.gov/developmental-disabilities/reporting-abuse"],
  riLaw:["R.I. Gen. Laws § 40.1-27-2 · Duty to report","https://webserver.rilegislature.gov/statutes/TITLE40.1/40.1-27/40.1-27-2.htm"],
  riWhere:["RI EOHHS · Where to report abuse (PDF)","https://eohhs.ri.gov/sites/g/files/xkgbur226/files/2026-02/RI%20CI%20Education%20Materials%20%281%29.pdf"],
  riMeds:["212-RICR-10-05-1.11 · Medication in developmental disability organizations","https://regulations.justia.com/states/rhode-island/title-212/chapter-10/subchapter-05/part-1/section-212-ricr-10-05-1-11"],
  ctProtocol:["CT DDS · Regional abuse and neglect reporting protocol","https://portal.ct.gov/dds/home/regional-abuse-and-neglect-reporting-protocol"],
  ctFacts:["CT DDS · Abuse and neglect fact sheet (PDF)","https://portal.ct.gov/dds/-/media/dds/factsheets/ifs_abuneg_ind.pdf"],
  ctArchive:["CT DDS · Reporting protocol (Disability Rights CT note)","https://portal.ct.gov/dds/searchable-archive/investigations/investigations/regional-abuse-and-neglect-reporting-protocol"],
  ctMeds:["CT DDS · Medication Administration Certification Program","https://portal.ct.gov/dds/searchable-archive/educationalsupport/medication-administration/about-medication-administration-and-training-services"],
  nhAPS:["NH DHHS · Report adult abuse","https://www.dhhs.nh.gov/report-concern/adult-abuse"],
  nhBEAS:["NH BEAS · Abuse Hurts at Any Age (PDF)","https://Www.Dhhs.Nh.Gov/sites/g/files/ehbemt476/files/documents/2021-11/beas-abuse-hurts.pdf"],
  nhRule:["NH He-E 701.03 · Adult protection reports","https://regulations.justia.com/states/new-hampshire/he/subtitle-he-e/chapter-he-e-700/part-he-e-701/section-he-e-701-03"],
  nhDCYF:["NH DHHS · Report child abuse","https://dhhs.nh.gov/report-concern/report-child-abuse"],
  nhMeds:["NH He-M 1201 · Healthcare coordination and administration of medications","https://gc.nh.gov/rules/state_agencies/he-m1200.html"],
  nyJC:["NY Justice Center · Reporting an incident","https://www.justicecenter.ny.gov/reporting-incident"],
  nyContact:["NY Justice Center · Contact us","https://www.justicecenter.ny.gov/contact-us"],
  nyOPWDD:["OPWDD · Contact us (reportable incidents)","https://opwdd.ny.gov/contact-us"],
  nySCR:["NY OCFS Pub. 1159 · Reporting child abuse (PDF)","https://www.nyc.gov/assets/acs/pdf/child_welfare/OCFSPub1159.pdf"],
  samhsaTIC:["SAMHSA · Trauma-informed approaches and programs","https://www.samhsa.gov/mental-health/trauma-violence/trauma-informed-approaches-programs"],
  hipaaMin:["HHS · HIPAA minimum necessary requirement","https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html"],
  cdcSeizure:["CDC · First aid for seizures","https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html"],
  readyDis:["Ready.gov · People with disabilities","https://www.ready.gov/disability"],
  ma511:["115 CMR 5.11 · Crisis prevention, response and restraint (Massachusetts)","https://www.law.cornell.edu/regulations/massachusetts/115-CMR-5-11"],
  arcSex:["The Arc and AAIDD · Position statement on sexuality","https://thearc.org/position-statements/sexuality/"],
  tchHumility:["Think Cultural Health · Cultural humility (July 2023 newsletter)","https://thinkculturalhealth.hhs.gov/resources/newsletters/202307"],
  clas:["HHS Office of Minority Health · National CLAS Standards","https://minorityhealth.hhs.gov/cultural-and-linguistic-competence"],
  nyMeds:["NYSED · RN supervision of unlicensed staff in OPWDD settings","https://www.op.nysed.gov/professions/registered-professional-nursing/sed-omrdd-memorandum-of-understanding-for-rn-nursing-supervision"],
  ddsSwallow:["Mass.gov · DDS Safe Swallowing Campaign","https://www.mass.gov/info-details/dds-safe-swallowing-campaign"]
 };
 /** State layer. Each entry: plain-language rules and the sources they come from. */
 const states={
  MA:{name:"Massachusetts",rules:{
   abuse:["Adults with disabilities ages 18 to 59: call CPPD, the Commission for the Protection of Persons with Disabilities (formerly DPPC), 24 hours a day at 1-800-426-9009. Deaf and hard of hearing callers can use VRS or MassRelay 711.",
    "Adults 60 and over living in the community: call Adult Protective Services at 1-800-922-2275.",
    "Children under 18: report to DCF right away. Weekdays 9 to 5 call the local DCF area office. Nights, weekends and holidays call the Child-at-Risk Hotline, 1-800-792-5200.",
    "People of any age in a long-term care facility: call the Department of Public Health at 1-800-462-5540.",
    "Make the oral report immediately, then file the written report within 48 hours. Reporting is your own duty: do not rely on a supervisor to file it for you.",
    "In an emergency, call 911 first."],
   incidents:["DDS incident reports (115 CMR 13.00) are reviewed at a major or minor level. In the DDS paper process, major-level incidents are sent within 1 day of discovery and minor-level incidents within 3 days.",
    "An incident report never replaces a mandated abuse report. If both apply, do both."],
   medication:["In DDS, DMH, DCF and MassAbility community programs, unlicensed staff must be MAP certified before they give medication. You must be 18 or older, and you may not give medication until you pass every part of the MAP test.",
    "MAP sites have licensed professionals available 24 hours a day for medication questions."]
  },sources:{abuse:["cppd","cppdHome","aps","dcf"],incidents:["dds13"],medication:["map"]},checked:"2026-12-20"},
  RI:{name:"Rhode Island",rules:{
   abuse:["Abuse, neglect or mistreatment of a person with a developmental disability: call the BHDDH Quality Assurance hotline at 401-462-2629. It is open 24 hours a day, every day.",
    "Rhode Island law (R.I. Gen. Laws § 40.1-27-2) also requires a written report to BHDDH within 24 hours or by the end of the next business day.",
    "Adults 60 and over: also report to the Office of Healthy Aging Adult Protective Services, 401-462-0555, 24 hours a day.",
    "Children under 18: also report to DCYF at 1-800-RI-CHILD (1-800-742-4453), 24 hours a day.",
    "In an emergency, call 911 first."],
   incidents:["Write incident reports the way your agency’s policy says. When an incident could involve abuse, neglect or mistreatment, also call the BHDDH Quality Assurance hotline, 401-462-2629.",
    "An incident report never replaces an abuse report."],
   medication:["In licensed developmental disability organizations, staff may give medication only after documented medication administration training by a professional nurse (212-RICR-10-05-1.11).",
    "The medication record lists every staff member allowed to give medication. After a medication error, follow your agency’s protocol and contact the agency nurse or prescriber."]
  },sources:{abuse:["riQA","riLaw","riWhere"],incidents:["riQA"],medication:["riMeds"]},checked:"2026-12-20"},
  CT:{name:"Connecticut",rules:{
   abuse:["Every DDS and qualified provider employee or volunteer must report suspected abuse or neglect of a person with an intellectual disability (Conn. Gen. Stat. § 46a-11b).",
    "If you believe abuse or neglect happened, first act to stop it and protect the person, then report right away.",
    "Report abuse or neglect of a person with an intellectual disability to the DDS Abuse Investigation Division (AID), 1-844-878-8923. Speak to a person: a voicemail does not count as a report.",
    "Children 17 and under: also call the DCF Careline, 1-800-842-2288. Adults 60 and over: also call DSS Protective Services for the Elderly, 1-888-385-4225.",
    "Follow every verbal report with a written report. DDS and provider staff use Form 255.",
    "In an emergency, call 911 first."],
   incidents:["A report to Disability Rights Connecticut does not meet the mandated reporting law. Report to AID or another authorized agency.",
    "An incident report never replaces an abuse report."],
   medication:["Non-licensed staff of DDS or its providers must complete the DDS Medication Administration Certification Program before giving medication, and recertify every two years.",
    "A registered nurse delegates medication administration to certified non-licensed staff."]
  },sources:{abuse:["ctProtocol","ctFacts"],incidents:["ctProtocol","ctArchive"],medication:["ctMeds"]},checked:"2026-12-20"},
  NH:{name:"New Hampshire",rules:{
   abuse:["Anyone who believes a vulnerable adult is being abused, neglected or exploited must report immediately to the Bureau of Elderly and Adult Services (BEAS), 1-800-949-0470 or 603-271-7014 (RSA 161-F:46).",
    "After hours, on weekends and on holidays, call 911 or the local police.",
    "Children under 18: report immediately to DCYF Central Intake, 1-800-894-5533 in New Hampshire or 603-271-6562, 24 hours a day.",
    "In an emergency, call 911 first."],
   incidents:["BEAS starts an investigation within 72 hours of a report, or right away when someone is in danger (He-E 701.03).",
    "Follow your area agency’s incident procedures too. An incident report never replaces an abuse report."],
   medication:["In developmental services, only authorized providers or licensed persons may give medication (He-M 1201.04).",
    "To become an authorized provider, finish at least 8 hours of classroom training from a nurse trainer using the state curriculum, then pass the nurse trainer’s direct observation (He-M 1201.06).",
    "Write up a medication error or refusal right away and send it to the nurse trainer within 24 hours."]
  },sources:{abuse:["nhAPS","nhBEAS","nhDCYF"],incidents:["nhRule"],medication:["nhMeds"]},checked:"2026-12-20"},
  NY:{name:"New York",rules:{
   abuse:["Mandated reporters must report abuse, neglect and significant incidents immediately to the Justice Center’s Vulnerable Persons’ Central Register (VPCR), 1-855-373-2122, open 24 hours a day.",
    "If someone is in immediate danger, call 911 first, then call the hotline.",
    "Relay users dial 711 and give the operator 1-855-373-2122. Deaths are reported at 1-855-373-2124.",
    "Children: mandated reporters call the Statewide Central Register at 1-800-635-1522 (public line 1-800-342-3720), then send a written report (form LDSS-2221A) within 48 hours."],
   incidents:["All reportable incidents in programs operated or certified by OPWDD go to the Justice Center at 1-855-373-2122.",
    "Also follow your agency’s own OPWDD incident procedures. An incident report never replaces an abuse report."],
   medication:["In OPWDD settings, direct support staff give medication only after an OPWDD-approved medication course and certification, often called AMAP.",
    "Medication certification is renewed every year, and a registered nurse supervises unlicensed staff doing nursing tasks."]
  },sources:{abuse:["nyJC","nyContact","nySCR"],incidents:["nyOPWDD"],medication:["nyMeds"]},checked:"2026-12-20"}
 };
 const choice=([label,next,feedback])=>({label,next,feedback});
 const q=(text,...choices)=>({text,choices:choices.map(choice)});
 const end=text=>({text,end:true});
 const courses=[];
 // Rotate answer order question by question, so the right answer isn't always first.
 const mix=checks=>checks.map(([prompt,options,correct,why],i)=>{
  const k=i%options.length;
  return [prompt,[...options.slice(k),...options.slice(0,k)],(correct-k+options.length)%options.length,why];
 });
 function course(id,title,setting,cast,summary,points,rule,story,check,refs=[]){
  courses.push({id,title,setting,cast,summary,points,rule,refs,
   scenario:{id:"academy-"+id,title,start:"start",nodes:story},check});
 }

 course("person-centered","Person-centered support","home",["Rosa"],
  "The person leads their own life. Your job is to support their choices.",
  ["Ask the person first. Talk to them, not about them.","Offer real choices, including no.","Use the person's preferred name, language and way of communicating.","Respect privacy: knock, ask before helping with personal care, keep information on a need-to-know basis."],null,{
  start:q("Rosa usually eats lunch at noon. Today she says she wants to wait. A coworker says, “Just give it to her now.”",
   ["Ask Rosa when she would like to eat","ask","Rosa says 1 pm. You note her choice."],
   ["Serve lunch at noon anyway","fix","Rosa pushes the plate away and looks upset."]),
  ask:q("At 1 pm, Rosa asks for a sandwich that is not on the menu.",
   ["Check what is available and offer options","done","Rosa picks between two sandwiches she likes."],
   ["Explain the plan and ask what would work","plan","Rosa agrees to tomorrow's menu if she can pick dessert."]),
  fix:q("Rosa is upset. What now?",
   ["Apologize and ask when she would like to eat","ask","Rosa calms down and says 1 pm."],
   ["Ask your supervisor how the plan handles meal times","help","Your supervisor reminds you meal times are Rosa's choice."]),
  done:end("Rosa made her own choices. Person-centered support means the person decides."),
  plan:end("You worked out a plan together. Rosa's voice shaped the outcome."),
  help:end("Checking the plan helped you correct course. Next time, ask the person first.")},
  [["Who decides what time Rosa eats lunch?",["Rosa","The schedule","The staff on shift"],0,"Routines support the person. Rosa can change her own routine."],
   ["A visitor asks you about a person's diagnosis. What do you do?",["Share it so they understand","Keep it private unless the person agrees and policy allows","Tell them to read the file"],1,"Information belongs to the person. Share only on a need-to-know basis."],
   ["Which shows respect?",["Talking about someone while they are in the room","Speaking directly to the person","Using a nickname they don't like"],1,"Talk to people, not about them."]],["nadsp"]);

 course("communication","Being a communication partner","cafe",["Dana"],
  "Every person communicates. Your job is to listen, wait and make it easy to be understood.",
  ["Keep the person's AAC device or board within reach, charged and switched on.","Wait. Give at least 10 seconds before you repeat or rephrase.","Model words on their device as you talk.","Never speak for the person or finish their message unless they ask you to."],null,{
  start:q("Dana uses a communication device. At the café the server asks you what Dana wants.",
   ["Turn to Dana and wait for her answer","wait","Dana starts typing on her device."],
   ["Order Dana's usual for her","fix","Dana shakes her head. She wanted something new."]),
  wait:q("Dana is still composing. The server looks impatient.",
   ["Tell the server Dana is answering and keep waiting","done","Dana orders a lemonade. The server repeats it back to her."],
   ["Point to the drinks page on Dana's device","modeled","Dana finds lemonade faster and orders it herself."]),
  fix:q("Dana is shaking her head. What now?",
   ["Apologize to Dana and ask her what she wants","wait","Dana starts typing."],
   ["Ask Dana if she wants the menu pictures","help","Dana points to a picture of lemonade."]),
  done:end("Dana ordered for herself. Waiting is one of the most powerful supports."),
  modeled:end("Showing where the word is, without choosing for her, made it easier for Dana to answer."),
  help:end("You fixed the mistake and gave Dana another way to answer.")},
  [["How long should you usually wait before repeating a question?",["2 seconds","At least 10 seconds","You should not wait"],1,"Many AAC users need time to find and build a message."],
   ["Dana's device battery is low before an outing. What do you do?",["Charge it or bring a charger and backup board","Leave it so it is lighter","Tell Dana to point instead"],0,"A device is the person's voice. Keep it ready."],
   ["Who should answer a question asked to Dana?",["Dana","Her support staff","Whoever knows her best"],0,"Direct the conversation to the person."]],["asha"]);

 course("behavior","Positive behavior support and calming","home",["Drew"],
  "Behavior is communication. Look for the need behind it and change what you can.",
  ["Ask what the behavior is telling you: pain, noise, hunger, boredom, a change, something else?","Lower demands, lower your voice and give space.","Offer two real choices. Follow the person's support plan.","Afterward, talk about what helped and update the plan together. Restraint is only used as the person's plan and the law allow."],null,{
  start:q("Drew is pacing and yelling after the TV channel was changed without asking him.",
   ["Give space and calmly ask what he wants","space","Drew points to the remote."],
   ["Tell him to calm down or lose TV time","fix","Drew yells louder and knocks over a chair."]),
  space:q("Drew wants his show back. Another person is watching something else.",
   ["Offer two choices: his show in the den, or his show after this one","done","Drew chooses the den. He settles in."],
   ["Ask both people to agree on a plan","agree","They agree to take turns each hour."]),
  fix:q("Drew is more upset. What now?",
   ["Step back, lower your voice and make the room safer","help","With more space, Drew slows down. You offer the den."],
   ["Call your supervisor and follow Drew's plan","help","Your supervisor helps you follow the calming steps in Drew's plan."]),
  done:end("You found the need behind the behavior and offered real choices."),
  agree:end("A shared plan prevents the same problem next time."),
  help:end("Lowering demands and following the plan helped Drew feel safe. Talk later about what worked.")},
  [["What is the first question to ask about a behavior?",["How do I stop it?","What is this person telling me?","Who is to blame?"],1,"Behavior often communicates a need."],
   ["Which response lowers stress?",["Standing close and speaking loudly","Giving space and speaking calmly","Listing consequences"],1,"Less pressure helps people regain control."],
   ["When may physical restraint be used?",["Whenever a person won't listen","Only as the person's plan and the law allow","As a consequence"],1,"Restraint is tightly limited. Follow the plan, policy and regulations."]],["nadsp"]);

 course("teaching","Teaching a task step by step","kitchen",["Walt"],
  "Break tasks into small steps, give the least help that works, and fade it over time.",
  ["Use a task analysis: the task written as small steps, like the steps in My day.","Start with the least help: wait, then a gesture, then a short spoken cue, then show, then help hands-on only with permission.","Praise effort and success in an adult way. Never do the whole task for the person if they can do part.","Fade your help as the person learns. Write down what help was needed."],null,{
  start:q("Walt is learning to make coffee. He stops after filling the pot with water.",
   ["Wait a few seconds, then point to the coffee scoop","gesture","Walt picks up the scoop."],
   ["Finish making the coffee for him","fix","The coffee is made, but Walt didn't practice the step."]),
  gesture:q("Walt adds coffee but isn't sure how much.",
   ["Show the picture step: two scoops","done","Walt adds two scoops and starts the machine."],
   ["Say “Two scoops” once","cue","Walt adds two scoops."]),
  fix:q("Walt says, “I wanted to do it.” What now?",
   ["Apologize and let him make the next pot","gesture","Walt starts again. You wait at the scoop step."],
   ["Ask Walt what help he wants","help","Walt asks for the picture steps."]),
  done:end("A picture cue gave just enough help. Next time, try waiting a little longer first."),
  cue:end("A short spoken cue worked. Over time, fade to just waiting."),
  help:end("Asking what help the person wants respects their independence.")},
  [["What is a task analysis?",["A test of skills","A task written as small steps","A report about the person"],1,"Small steps make tasks learnable."],
   ["Which help should you try first?",["Hands-on help","Waiting and then a gesture","Doing it for them"],1,"Start with the least help that works."],
   ["Why fade prompts?",["So the person becomes more independent","So staff do less work","It is required every day"],0,"The goal is independence."]],[]);

 course("job-coach","Job coaching and supported work","store",["Pat","Alex"],
  "Help people learn the job, connect with coworkers and need you less over time.",
  ["Learn the job yourself first, then break it into steps.","Teach on the job, during real work, using the employer's way of doing things.","Build natural supports: coworkers and supervisors the person can go to.","Step back as the person succeeds. Check in, don't hover."],null,{
  start:q("Alex started stocking shelves at Pat's store. Alex asks you every question instead of the supervisor.",
   ["Introduce Alex to a coworker who can help","natural","The coworker shows Alex where the labels are."],
   ["Keep answering every question","fix","Alex does well when you're there but struggles when you leave."]),
  natural:q("Alex is doing well. When do you step back?",
   ["Agree on a plan to check in less each week","done","Alex and Pat agree to a weekly check-in."],
   ["Ask Alex how much support he wants now","asked","Alex says he wants help only on truck days."]),
  fix:q("Alex struggles when you're not there. What now?",
   ["Make a picture checklist for the job","help","Alex uses the checklist and asks a coworker for the rest."],
   ["Ask Pat which coworker could help","natural","Pat pairs Alex with an experienced coworker."]),
  done:end("You built natural supports and faded your help. That is the goal of job coaching."),
  asked:end("Alex set the level of support. People should help decide how much coaching they get."),
  help:end("A visual checklist helped Alex work more independently.")},
  [["What are natural supports?",["Help from coworkers and supervisors","Help only from the job coach","Medication"],0,"Natural supports last after the job coach steps back."],
   ["Where is the best place to teach job tasks?",["At home","On the job, during real work","In a classroom only"],1,"Skills are easiest to use where they are learned."],
   ["Who should decide when coaching fades?",["Only the employer","The person, with the team","The job coach alone"],1,"The person helps set their own goals."]],[]);

 course("documentation","Objective documentation","office",["Jamie"],
  "Write what you saw and heard, when, and what you did. Leave out guesses and labels.",
  ["Write facts: what happened, when and where.","Quote the person's words, or describe their AAC message or gesture.","Separate what you saw from what someone told you.","No labels like “lazy”, “manipulative” or “attention seeking”. Never change or backdate a note."],null,{
  start:q("Jamie asks you to document that a person refused dinner and went to their room.",
   ["Write: “At 5:30 pm, Sam said ‘No thanks’ and went to his room.”","fact","That is clear, factual and has a time."],
   ["Write: “Sam was being difficult again.”","fix","That is an opinion. It doesn't say what happened."]),
  fact:q("Later Sam tells you his stomach hurt. You didn't see that.",
   ["Add: “At 7 pm Sam said his stomach hurt earlier.”","done","You noted who said it and when."],
   ["Add: “Sam had a stomachache.”","source","Jamie asks you to show that Sam reported it, not that you observed it."]),
  fix:q("Jamie asks you to rewrite the note.",
   ["Rewrite it with the time, Sam's words and what he did","fact","Now anyone can understand what happened."],
   ["Ask Jamie for an example","help","Jamie shows you how to describe what you saw."]),
  done:end("Your note is objective and shows where each fact came from."),
  source:end("Always show whether you observed something or someone reported it."),
  help:end("An example helped you write a factual note. Facts help the whole team support the person.")},
  [["Which is objective?",["He was angry","He said “Leave me alone” and closed the door","He had an attitude"],1,"Describe words and actions, not judgments."],
   ["A person tells you they fell yesterday. How do you write it?",["They fell yesterday","They said they fell yesterday","Possible fall"],1,"Show it was reported, not observed."],
   ["You made an error in a note from yesterday. What do you do?",["Erase it","Correct it the approved way, with today's date","Leave it"],1,"Never change or backdate records. Use your agency's correction process."]],[]);

 course("reporting","Reporting abuse and neglect","office",["Robin"],
  "If you suspect abuse or neglect, keep the person safe, then report right away. You don't need proof.",
  ["Make sure the person is safe. Call 911 in an emergency.","Report suspected abuse or neglect right away. You don't need proof, and you don't investigate.","Listen calmly. Don't promise to keep it secret, and don't ask leading questions.","Tell your supervisor too, but your report is your own duty."],"abuse",{
  start:q("A person you support has a new bruise and says, “Don't tell. He'll be mad.”",
   ["Make sure they're safe, listen and explain you have to tell people who can help","safe","The person is safe now. You don't promise secrecy."],
   ["Promise to keep it a secret","fix","Promising secrecy may stop them from trusting you later."]),
  safe:q("There is no emergency. What next?",
   ["Call the abuse hotline now and follow up with the written report","done","The hotline takes your report. You file the written report on time."],
   ["Tell your supervisor and wait for them to report","wait","Your supervisor should know, but you still need to report yourself."]),
  fix:q("You promised secrecy. What now?",
   ["Explain kindly that you must tell people who can keep them safe","safe","The person nods. You stay with them."],
   ["Ask your supervisor what to do","help","Your supervisor reminds you: you must still report right away."]),
  done:end("You kept the person safe and made the report yourself, right away."),
  wait:end("Telling your supervisor is good, but you are still responsible for making the report yourself."),
  help:end("You may never keep suspected abuse a secret. Report right away and support the person.")},
  [["Do you need proof before reporting?",["Yes","No. Reasonable suspicion is enough","Only if the person agrees"],1,"Report suspicion. Investigators find the facts."],
   ["Your supervisor says they'll handle the report. Are you done?",["Yes","No. You still make your own report","Only if they put it in writing"],1,"Mandated reporting is an individual duty."],
   ["A person says “Don't tell anyone.” What do you say?",["I promise","I have to tell people who can help keep you safe","I'll think about it"],1,"Never promise secrecy about abuse."]],["cppd","aps","dcf"]);

 course("incidents","Incident reports","home",["Taylor"],
  "Incidents like injuries, falls, hospital visits or police contact need a timely, factual report to your agency.",
  ["Keep the person safe and get medical help if needed.","Tell your supervisor right away.","Write a factual incident report as soon as you can.","An incident report never replaces an abuse report. If both apply, do both."],"incidents",{
  start:q("Taylor trips on a rug and cuts her hand. It is bleeding a little.",
   ["Give first aid, then tell your supervisor","report","The cut is cleaned and covered. Your supervisor asks for an incident report."],
   ["Clean it up and say nothing","fix","The next shift notices the bandage and doesn't know what happened."]),
  report:q("What goes in the incident report?",
   ["What happened, when, where, who was there and what you did","done","Your supervisor sends it on through the agency's process."],
   ["Your opinion of who caused it","opinion","Your supervisor asks you to stick to facts."]),
  fix:q("The next shift asks about the bandage. What now?",
   ["Tell your supervisor and write the report now","help","Your supervisor helps you file it, late but complete."],
   ["Tell the next shift and leave it there","help","Your supervisor explains an incident report is still required."]),
  done:end("You gave care, told your supervisor and wrote a factual report on time."),
  opinion:end("Facts, not opinions, make incident reports useful."),
  help:end("Late is better than never, but report right away next time. Your agency has deadlines.")},
  [["What comes first after an injury?",["The report","The person's safety and care","Calling family"],1,"Care and safety come first."],
   ["You suspect the injury came from abuse. Is the incident report enough?",["Yes","No. Also make an abuse report","Only if a nurse agrees"],1,"Do both when both apply."],
   ["Which belongs in an incident report?",["Who was careless","Time, place, what happened and what you did","Rumors"],1,"Stick to facts."]],["dds13"]);

 course("medication","Medication support","home",["Robin"],
  "Only trained, authorized staff give medication. Check every time, and speak up about any problem.",
  ["Give medication only if you are trained and authorized.","Check the right person, medication, dose, time and route every time.","If anything doesn't match, stop and ask the licensed professional before giving it.","Report medication errors right away. Honesty keeps people safe."],"medication",{
  start:q("Robin's medication label says one tablet. The chart says two.",
   ["Stop and call the licensed professional","asked","The pharmacist says the dose changed. The chart is updated correctly."],
   ["Give two because that's what you did last week","fix","Now you're not sure which dose was right."]),
  asked:q("While you wait, Robin asks why there's a delay.",
   ["Explain you're checking to make sure it's right","done","Robin thanks you."],
   ["Say it's nothing","said","Robin worries. Clear, honest answers help."]),
  fix:q("You're not sure you gave the right dose. What now?",
   ["Report it right away to the licensed professional and supervisor","help","They check on Robin and guide you."],
   ["Wait and see","help","Waiting can be dangerous. Report it right away."]),
  done:end("You stopped, checked and kept Robin informed."),
  said:end("You were right to check. Next time, tell Robin why."),
  help:end("Reporting a possible medication error right away is the safe and honest choice.")},
  [["The label and the chart don't match. What do you do?",["Pick one","Stop and ask the licensed professional","Skip the medication"],1,"Never guess. Clarify first."],
   ["Who may give medication?",["Anyone on shift","Only trained, authorized staff","The person's friend"],1,"Follow your training and the rules in your state."],
   ["You made a medication error. What now?",["Report it right away","Hide it","Fix it tomorrow"],0,"Fast reporting protects the person."]],["map"]);

 course("boundaries","Professional boundaries and self-care","cafe",["Casey"],
  "Caring relationships still have limits. Healthy boundaries protect the people you support and you.",
  ["Don't share personal phone numbers, social media or money with people you support unless your agency allows it.","Don't accept or give gifts outside your agency's policy.","Don't post photos or stories about people you support.","Take your breaks, ask for help, and talk to your supervisor when the work feels heavy."],null,{
  start:q("Casey, who you support, asks to follow you on social media.",
   ["Thank Casey and explain you keep work and personal accounts separate","kind","Casey says okay and asks if you can still talk at work."],
   ["Accept the request","fix","Casey sees your personal photos and messages you at night."]),
  kind:q("Casey offers you a gift for your birthday.",
   ["Check your agency's gift policy and thank Casey","done","Your supervisor says a card is fine. You thank Casey."],
   ["Accept $50 cash","cash","Cash gifts usually go against policy. You return it kindly."]),
  fix:q("Casey is messaging you late at night. What now?",
   ["Talk to your supervisor and set a kind limit with Casey","help","With your supervisor, you explain the change to Casey."],
   ["Block Casey without saying anything","help","Casey feels hurt. Talk with your supervisor about a kinder way."]),
  done:end("You stayed kind and kept healthy limits."),
  cash:end("Gifts of money can harm trust. Follow the policy and return them kindly."),
  help:end("Boundaries are easier to keep than to fix. Your supervisor can help.")},
  [["A person asks for your personal phone number. What do you do?",["Give it","Follow agency policy and explain kindly","Ignore them"],1,"Use work contact methods."],
   ["Is it okay to post a photo of a person you support?",["Yes, if it's nice","No, not without the person's consent and agency approval","Yes, on a private account"],1,"Protect privacy."],
   ["You feel burned out. What helps?",["Keep it to yourself","Talk to your supervisor and use breaks and supports","Skip shifts without telling anyone"],1,"Asking for support is part of doing the job well."]],["nadsp"]);

 course("mobility","Supporting people who use wheelchairs and mobility aids","street",["Lee"],
  "A wheelchair, walker or cane is part of the person’s personal space. Ask first and follow their lead.",
  ["Ask before you help. If the person says yes, follow their instructions.","Don’t touch, push, lean on or move someone’s wheelchair, walker or cane without permission.","Talk to the person directly. For longer talks, sit so you are at eye level.","Keep paths clear, and check ramps, entrances and restrooms before an outing.","Do transfers and repositioning only as written in the person’s plan and only after you are trained. Lock the brakes first.","Use respectful words: “wheelchair user,” not “wheelchair bound.”"],null,{
  start:q("You and Lee arrive at the movie theater. A sign board is blocking the ramp, and you are running late.",
   ["Ask Lee how he wants to handle it","ask","Lee asks you to tell the staff while he waits by the door."],
   ["Grab Lee’s chair and tip it up the steps","fix","Lee says, “Stop! Don’t move my chair without asking.”"]),
  ask:q("Staff move the sign. Inside, the usher asks you, not Lee, where Lee wants to sit.",
   ["Turn to Lee so he can answer","direct","Lee picks a spot in the wheelchair seating row."],
   ["Say, “Please ask Lee. It’s his choice.”","advocate","The usher apologizes and asks Lee."]),
  fix:q("Lee is upset. What now?",
   ["Let go, apologize and ask how he wants help","ask","Lee asks you to tell the staff about the ramp."],
   ["Ask theater staff to clear the ramp","ramp","Staff move the sign, and Lee rolls up the ramp himself."]),
  direct:end("Lee chose his own seat. Talking to the person, not their supporter, shows respect."),
  advocate:end("You helped others treat Lee with respect too."),
  ramp:end("A clear ramp let Lee get in on his own terms. Next time, ask before touching his chair.")},
  [["Lee is moving slowly up a ramp. What should you do?",["Ask if he wants help and follow his answer","Push his chair to speed things up","Walk ahead and wait at the top"],0,"Ask first. If he says yes, follow his instructions."],
   ["Is it okay to lean on someone’s wheelchair or hang your bag on it?",["Yes, if it is quick","No, the chair is part of their personal space","Only if they are not looking"],1,"Treat a mobility device like part of the person."],
   ["Before you help with a transfer, what must be true?",["It is in the person’s plan, you are trained for it, and the brakes are locked","You feel strong enough","Another staff member said it is easy"],0,"Transfers done the wrong way can hurt the person and you."]],["unitedspinal"]);

 course("mealtime","Safe mealtimes and dining plans","kitchen",["Walt"],
  "Choking and swallowing problems are serious risks for many people with IDD. The dining plan keeps meals safe and enjoyable.",
  ["Read the person’s dining or mealtime plan before every meal you support: food texture, drink thickness, position, pace and the help they need.","Serve only food and drinks that match the plan, including snacks, treats and food on outings.","Help the person sit upright, take small bites and eat slowly. Stay with them for the whole meal.","Watch for warning signs, such as coughing before or after swallowing, a lot of drooling, or food pocketed in the cheek. Tell your supervisor or nurse and write down what you saw.","If someone is choking and can’t breathe, cough or talk, call 911 and follow your first-aid training and agency protocol."],null,{
  start:q("Walt’s dining plan says food cut into bite-size pieces, and someone stays with him while he eats. At a cookout, a neighbor hands Walt a whole hot dog.",
   ["Thank the neighbor and cut it into bite-size pieces first","pace","Walt starts eating right away, very fast."],
   ["Let Walt eat it whole, just this once","fix","Walt coughs hard after a big bite."]),
  pace:q("Walt is taking big bites quickly.",
   ["Sit with Walt and remind him: small bites, slow down","done","Walt slows down and enjoys his meal."],
   ["Offer a drink between bites the way his plan says","drink","Walt sips between bites, as his plan describes."]),
  fix:q("Walt coughs, then he can talk and breathe again. What now?",
   ["Stop the food, stay with him and tell the nurse or supervisor","report","The nurse checks on Walt and asks you to write down what happened."],
   ["Check his plan and cut the rest into bite-size pieces","plan","Walt finishes his meal safely with you beside him."]),
  done:end("You followed the plan and stayed with Walt for the whole meal."),
  drink:end("Following every part of the plan, food and drink, keeps meals safe."),
  report:end("Coughing during a meal is a warning sign. Telling the nurse lets the team review his plan."),
  plan:end("The dining plan applies everywhere, even at parties and cookouts.")},
  [["Where do you find out what food texture a person needs?",["Their dining or mealtime plan","Other people at the table","What they usually eat"],0,"The plan comes from clinicians who assessed the person. Follow it every time."],
   ["Which can be a warning sign of swallowing trouble?",["Coughing before or after swallowing","Asking for seconds","Talking about the food"],0,"Coughing, a lot of drooling or food pocketed in the cheek can be signs. Report what you see."],
   ["Someone is choking and can’t breathe, cough or talk. What do you do first?",["Call 911 and follow your first-aid training and agency protocol","Give them water","Wait to see if it passes"],0,"Choking is an emergency. Get help right away."]],["ddsSwallow"]);

 course("trauma","Trauma-informed support","home",["Riley"],
  "Many people with IDD have lived through hard or frightening experiences. Trauma-informed support helps each person feel safe, respected and in control.",
  ["Safety first: help the person feel physically and emotionally safe.","Be trustworthy: say what will happen before it happens, and keep your word.","Give voice and choice: offer real choices and respect a no.","Work together: do things with the person, not to them.","Notice triggers, such as loud voices, touch without warning or certain places, and follow the support plan.","Respect culture, history and gender, including who the person wants for personal care."],null,{
  start:q("Riley is getting ready for her day program. You reach from behind to zip her coat. She jumps, pulls away and starts to cry.",
   ["Step back, give her space and calmly say what happened","calm","Riley breathes and watches you."],
   ["Tell her it’s fine and quickly try again","fix","Riley yells “No!” and covers her face."]),
  calm:q("Riley is calmer. The van comes in ten minutes.",
   ["Ask if she wants to zip it herself or have you help from the front","choice","Riley zips it herself while you hold the bottom of the coat."],
   ["Tell her what you will do before you do it, then wait for her okay","explain","Riley nods. You help from the front, slowly."]),
  fix:q("Riley is very upset. What now?",
   ["Stop, step back and lower your voice","calm","Riley’s breathing slows."],
   ["Ask a coworker she trusts to check in, and tell your supervisor what happened","team","Your supervisor reviews Riley’s plan with the team."]),
  choice:end("Riley stayed in control of her own body. Choice helps people feel safe."),
  explain:end("Saying what you’ll do before you do it builds trust."),
  team:end("Sharing what happened helps the team avoid this trigger next time. Keep notes factual: what you saw and heard.")},
  mix([["Which question fits a trauma-informed approach?",["What happened to you, and what helps you feel safe?","What is wrong with you?","Why can’t you just calm down?"],0,"Trauma-informed support looks for what helps a person feel safe."],
   ["Before helping with personal care, you should…",["Explain what you will do and wait for an okay","Do it fast so it is over","Do it from behind so they don’t see"],0,"Saying what will happen, and waiting for an okay, builds trust and safety."],
   ["A person says no to help. A trauma-informed response is…",["Respect the no and offer another choice","Insist because it is on the schedule","Ignore it and help anyway"],0,"Voice and choice: offer options and respect a no unless it is an emergency."]]),["samhsaTIC"]);

 course("privacy","Privacy and confidentiality","cafe",["Sam"],
  "A person’s health, behavior and life story belong to them. You protect their privacy every day.",
  ["Share personal information only with people who need it to support the person, and only as much as they need.","Never talk about the people you support in public, at home or on social media. No photos without their permission and your agency’s approval.","Keep records, phones and computers locked. Don’t leave notes or medication sheets where visitors can see them.","Knock before entering a person’s room, and ask before helping with personal care.","If you’re not sure whether you can share something, ask your supervisor first.","Privacy never stops you from reporting abuse, neglect or an emergency."],null,{
  start:q("You’re at a café with Sam. A neighbor stops by and asks you, “What’s wrong with him? What medicine does he take?”",
   ["Smile and say that’s Sam’s private information","sam","The neighbor says, “Oh, of course.”"],
   ["Answer the questions so the neighbor understands","fix","Sam looks down and stops talking."]),
  sam:q("The neighbor turns to Sam and says hello.",
   ["Let Sam answer for himself","own","Sam tells the neighbor about his new job."],
   ["Ask Sam if he’d like to introduce himself","introduce","Sam shakes hands and says his name."]),
  fix:q("You realize you shared private health information. What now?",
   ["Apologize to Sam and tell your supervisor","report","Your supervisor explains the agency’s privacy steps."],
   ["Stop sharing and turn the conversation back to Sam","sam","The neighbor turns to Sam and says hello."]),
  own:end("Sam shared what he wanted to share. His information is his."),
  introduce:end("Sam led the conversation. You protected his privacy and his voice."),
  report:end("Telling your supervisor quickly lets the agency fix the mistake the right way.")},
  mix([["A coworker from another house asks about a person’s diagnosis just to chat. You…",["Don’t share it. They don’t need it to support the person","Tell them everything","Post it in the group chat"],0,"Share only with people who need it, and only as much as they need."],
   ["Can you post a photo of a person you support on your own social media?",["No, not without their permission and your agency’s approval","Yes, if it’s a nice photo","Yes, if you blur the background"],0,"Photos are personal information. Most agencies don’t allow them on personal accounts."],
   ["Does privacy stop you from reporting suspected abuse?",["No. Always report abuse, neglect and emergencies","Yes, abuse is private","Only if the person agrees"],0,"Privacy rules never stop a required report."]]),["hipaaMin","nadsp"]);

 course("seizure","Seizure first aid","library",["Jordan"],
  "Seizures are common for people with some disabilities. Calm, simple first aid keeps the person safe.",
  ["Stay with the person and stay calm. Time the seizure.","Move hard or sharp things away. Put something soft under their head.","If they are lying down, gently turn them onto their side so their airway stays clear.","Never hold them down, and never put anything in their mouth.","Call 911 if the seizure lasts longer than 5 minutes, another one follows soon after, they have trouble breathing or don’t wake up, they get hurt, or it happens in water. Follow the person’s seizure plan too.","Afterward, help them rest somewhere safe, tell them what happened, and write down the time, how long it lasted and what you saw."],null,{
  start:q("At the library, Jordan suddenly stiffens, slides from his chair to the floor and starts jerking. You look at the clock: 2:10.",
   ["Move the chairs away and put your folded coat under his head","side","Jordan is still jerking. He is lying on his back."],
   ["Hold his arms still so he doesn’t get hurt","fix","Jordan’s arm hits yours hard. Holding him isn’t safe."]),
  side:q("You gently turn Jordan onto his side. It’s now 2:13.",
   ["Keep timing and stay with him","ends","At 2:14 the jerking stops. Jordan is sleepy."],
   ["Check his seizure plan for when to call 911","plan","His plan says to call 911 at 5 minutes. You keep watching."]),
  fix:q("Holding him isn’t working. What now?",
   ["Let go, clear the space and protect his head","side","Jordan is still jerking. You note the time."],
   ["Ask someone to call 911 while you clear the space","help","A librarian calls 911. You protect Jordan’s head."]),
  ends:end("Jordan rests on his side. You tell him what happened and write down the time, how long it lasted and what you saw."),
  plan:end("The seizure stopped before 5 minutes. You followed his plan, kept him safe and reported it."),
  help:end("Calling for help is never wrong when you’re unsure. Afterward, you report what you saw.")},
  mix([["What should you never do during a seizure?",["Put something in the person’s mouth","Time the seizure","Move hard things away"],0,"Never put anything in their mouth, and never hold them down."],
   ["When should you call 911?",["If it lasts longer than 5 minutes","Only if the person asks","Never, seizures always stop"],0,"Also call if another seizure follows soon after, breathing is hard, they get hurt or it happens in water. Follow the person’s seizure plan."],
   ["Why turn the person onto their side?",["To help keep their airway clear","To stop the seizure","So they fall asleep"],0,"Lying on the side helps keep the airway clear."]]),["cdcSeizure"]);

 course("emergency-prep","Emergency preparedness","home",["Lee"],
  "Storms, fires and power outages happen. A plan made ahead of time keeps everyone safer.",
  ["Know the home or program’s emergency plan: exits, the meeting place, and who needs what help to get out.","Practice drills with the people you support so the plan feels familiar.","Keep a kit ready: water, food, a flashlight, extra medicine, copies of key papers, chargers and backup power for devices.","Plan for each person’s needs: wheelchairs and other mobility aids, communication devices, sensory needs and comfort items.","In a fire, get everyone out, then call 911 from outside. Never go back in.","Keep important phone numbers on paper too, in case phones stop working."],null,{
  start:q("A winter storm knocks out the power at Lee’s home. Lee uses a power wheelchair. Its battery is at 30 percent.",
   ["Open the emergency kit and check the plan","kit","You find flashlights, water and a list of phone numbers."],
   ["Wait and hope the power comes back soon","fix","Two hours later, the battery is at 15 percent and the house is getting cold."]),
  kit:q("The plan says what to do if the power is out for more than a few hours.",
   ["Ask Lee if he’d like to switch to his manual chair to save the battery","manual","Lee moves to his manual chair. His power chair battery is saved."],
   ["Call your supervisor to follow the plan for a warm place with power","site","Your supervisor sets up an accessible ride."]),
  fix:q("It’s getting cold and the battery is low. What now?",
   ["Open the emergency kit and follow the plan","kit","You find flashlights, water and a list of phone numbers."],
   ["Call your supervisor and explain what’s happening","call","Your supervisor sends help and walks you through the plan."]),
  manual:end("Lee chose how to save his battery. Planning ahead gave him options."),
  site:end("Following the plan got Lee somewhere warm, with power for his chair."),
  call:end("Calling for help was right. Next time, open the plan as soon as the power goes out.")},
  mix([["What belongs in an emergency kit?",["Extra medicine, water, a flashlight and backup power for devices","Only snacks","Nothing, because responders bring supplies"],0,"Plan for medicine, supplies and power for assistive devices."],
   ["There is a fire. What do you do?",["Get everyone out, then call 911 from outside","Go back in for belongings","Hide in a closet"],0,"Get out, stay out and call 911."],
   ["Why practice drills with the people you support?",["So the plan feels familiar and less scary","Because it’s a rule with no purpose","It isn’t needed"],0,"Practice helps people know what to do and stay calmer in a real emergency."]]),["readyDis"]);

 course("deescalation","De-escalation without restraint","checkout",["Alex"],
  "When someone is upset, your calm words and actions can help them feel safe again. Restraint is never the plan.",
  ["Watch for early signs of stress: pacing, a louder voice, covering ears, saying the same thing again and again.","Stay calm. Use a quiet voice, few words and a relaxed body. Give extra space.","Find out what the person needs: a break, a quieter place, a favorite item, or help with something that isn’t working.","Offer choices instead of commands, and reduce triggers like noise or crowds when you can.","Follow the person’s behavior support plan. Restraint is allowed only in an emergency, using only methods from your agency’s approved training, and never as punishment or for convenience. In Massachusetts, see 115 CMR 5.11.","Afterward, help the person recover and write down what happened and what helped."],null,{
  start:q("At the store, the self-checkout keeps beeping “Unexpected item.” Alex starts pacing, his voice gets louder and he hits the scanner.",
   ["Step back, lower your voice and say, “That machine is annoying. Want a break?”","break","Alex stops hitting the scanner but is still pacing."],
   ["Grab his arm and tell him to stop now","fix","Alex pulls away and shouts. People stare."]),
  break:q("Alex is still upset, but he is listening.",
   ["Offer two choices: the cashier lane or a short walk outside first","choice","Alex picks the cashier lane. His shoulders drop."],
   ["Ask a store worker to fix the machine while Alex takes a breath","worker","The worker clears the error. Alex finishes paying."]),
  fix:q("Alex is more upset. What now?",
   ["Let go, give him space and speak quietly","break","Alex stops shouting but is still pacing."],
   ["Leave the cart and walk outside together","outside","Outside, Alex sits on a bench and breathes."]),
  choice:end("Choices gave Alex back some control. No restraint was needed."),
  worker:end("Fixing the real problem, the machine, ended the stress."),
  outside:end("Leaving a stressful place can help. Later, write down what happened and what helped.")},
  mix([["When is restraint allowed?",["Only in an emergency, using your agency’s approved methods","Whenever someone won’t follow directions","As a consequence for behavior"],0,"Restraint is an emergency, last-resort safety step. Never punishment or convenience."],
   ["Which helps calm a situation?",["A quiet voice, few words and extra space","Standing close and talking fast","Arguing about who is right"],0,"Calm body language and space help people feel safe."],
   ["Which is an early sign that someone is getting upset?",["Pacing and a louder voice","Smiling and chatting","Eating lunch"],0,"Notice early signs so you can help before it grows."]]),["ma511"]);

 course("relationships","Supporting relationships and sexuality","park",["Taylor"],
  "People with IDD have the same right as anyone to friends, dating, love and sexuality. Your job is to support their choices and their safety.",
  ["Friendships, dating and sexuality are human rights for people with IDD too.","Support the person’s choices about who they spend time with. Your own values are not the rule.","Support privacy: knock, close doors, and plan private time when the person wants it, following their plan.","Support learning about consent, healthy relationships, bodies and safety, using the person’s plan and your agency’s policies.","Watch for warning signs of exploitation or abuse, such as someone controlling the person’s money or cutting them off from friends, and report concerns.","Guardianship can affect some decisions. Check the person’s plan and ask your supervisor."],null,{
  start:q("Taylor tells you she has a boyfriend and wants to go to the movies with him on Saturday. A coworker says, “She shouldn’t be dating.”",
   ["Tell Taylor that sounds fun and ask how you can help her plan","plan","Taylor smiles and asks about bus times."],
   ["Agree with the coworker and change the subject","fix","Taylor stops talking and goes to her room."]),
  plan:q("Taylor asks what kind of help she will need on Saturday.",
   ["Ask Taylor what support she wants, and plan for her privacy","privacy","Taylor wants a ride there and to text you when it’s over."],
   ["Make a safety plan together: how she gets home and who she can call","safety","Taylor puts the house phone number in her phone."]),
  fix:q("You realize you didn’t respect Taylor’s choice. What now?",
   ["Knock, apologize and ask about her plans","plan","Taylor tells you about her boyfriend and the movie."],
   ["Talk with your supervisor about how to support relationships","supervisor","Your supervisor reviews Taylor’s plan and the agency’s policy with you."]),
  privacy:end("Taylor got the support she chose and had a private date."),
  safety:end("Taylor made her own plan and knows how to get help if she needs it."),
  supervisor:end("Knowing the plan and the policy helps you support Taylor’s choices with confidence.")},
  mix([["Do people with IDD have the right to date?",["Yes, like anyone else","Only with staff in the room","No"],0,"The Arc and AAIDD say people with IDD have the right to make choices about relationships and sexual expression."],
   ["A person you support wants private time with their partner. You…",["Support their privacy, following their plan and agency policy","Stay in the room the whole time","Tell their family to stop it"],0,"Privacy is part of dignity. Follow the plan and policy."],
   ["Which could be a sign of exploitation?",["A partner who takes the person’s money and keeps them from friends","A partner who calls to say goodnight","Going to the movies together"],0,"Control and isolation are warning signs. Report your concerns."]]),["arcSex"]);

 course("culture","Cultural humility","kitchen",["Morgan"],
  "Every person brings their own culture, faith, language and family traditions. Cultural humility means you keep asking and learning instead of assuming.",
  ["Cultural humility is lifelong: stay curious and learn from each person and family.","Notice your own beliefs and habits, and don’t treat them as the rule for everyone.","Ask about and respect each person’s language, food, faith, holidays, name, hair and skin care, and who they want for personal care.","Offer a trained interpreter or translated materials when the person or family prefers another language. Avoid using children as interpreters.","If you make a mistake, apologize, learn and do better."],null,{
  start:q("It’s Friday pizza night at Morgan’s house. Morgan says she is fasting until sunset for a religious holiday and asks to eat later.",
   ["Thank her for telling you and ask what she would like for her evening meal","ask","Morgan names a few foods and the time her fast ends."],
   ["Tell her pizza night is the house routine","fix","Morgan looks hurt and goes quiet."]),
  ask:q("Morgan’s mother offers to bring a dish for the holiday meal.",
   ["Welcome the idea and check Morgan’s dining plan and the agency’s food policy","family","Morgan’s mom brings the dish. Morgan shares it with the house."],
   ["Ask Morgan how she would like to celebrate at home","celebrate","Morgan asks for quiet time to pray, then a meal together."]),
  fix:q("You notice you put the routine ahead of Morgan’s faith. What now?",
   ["Apologize and ask how you can support her holiday","ask","Morgan tells you about the holiday and when her fast ends."],
   ["Talk with your supervisor about adding her holidays to her plan","plan","Your supervisor adds Morgan’s holidays and food needs to her plan."]),
  family:end("Morgan’s family and culture are part of her support."),
  celebrate:end("Morgan led the way. Asking, not assuming, is cultural humility."),
  plan:end("Writing it into her plan means every staff member can support her traditions.")},
  mix([["What is cultural humility?",["Staying curious and learning from each person, all your working life","Knowing everything about every culture","Treating everyone exactly the way you want to be treated"],0,"Cultural humility is a lifelong process of self-reflection and learning."],
   ["A family prefers Portuguese. Who should interpret at a medical meeting?",["A trained interpreter","Their 10-year-old child","Whoever is nearby"],0,"Use trained interpreters. Avoid using children as interpreters."],
   ["You make a mistake about someone’s culture. You…",["Apologize, learn and do better","Pretend it didn’t happen","Argue that you meant well"],0,"Owning mistakes builds trust."]]),["tchHumility","clas"]);

 const api={sources,states,courses};
 if(typeof module!=="undefined")module.exports=api;
 return api;
})();
