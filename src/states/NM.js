/** New Mexico: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NM",name:"New Mexico",checked:"2026-12-22",
 refs:{
  nmRule:["N.M. Admin. Code 8.370.10.8 · Reporting for community providers","https://www.law.cornell.edu/regulations/new-mexico/N-M-Admin-Code-SS-8.370.10.8"],
  nmHCA:["New Mexico Health Care Authority · Report abuse, neglect and exploitation","https://www.hca.nm.gov/"],
  nmAPS:["New Mexico Aging Services · Adult Protective Services","https://www.aging.nm.gov/adult-protective-services/"],
  nmKids:["New Mexico CYFD · Child abuse and neglect","https://www.cyfd.nm.gov/protective-services/child-abuse-and-neglect/"],
  nmTraining:["UNM Center for Development and Disability · DDSD training by job (PDF)","https://cdd.unm.edu/cddlearn/ddsd/JobRequirementsByJobClassification.pdf"]
 },
 rules:{
  abuse:[
   "In waiver services, staff and volunteers immediately call the Division of Health Improvement hotline at 1-800-445-6242 about abuse, neglect, exploitation, suspicious injuries or any death (NMAC 8.370.10.8).",
   "Other adults: call Adult Protective Services at 1-866-654-3219.",
   "Children: call Statewide Central Intake at 1-855-333-7233, or #SAFE from a cell phone, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "After the call, the written report form is due within 24 hours. The guardian or parent is also told within 24 hours, unless they are suspected.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In DD Waiver services, a nurse’s medication assessment (the MAAT) says what help a person needs. If it calls for help with medication, staff must take the state’s Assisting with Medication Delivery (AWMD) class.",
   "The state’s training list gives new staff 90 days to finish AWMD. Don’t help with medication until your agency says you are ready.",
   "Give medication only if your agency has trained you for it and authorized you.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["nmRule","nmHCA","nmAPS","nmKids"],incidents:["nmRule"],medication:["nmTraining"]}
});
