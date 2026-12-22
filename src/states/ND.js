/** North Dakota: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"ND",name:"North Dakota",checked:"2026-12-22",
 refs:{
  ndAdult:["North Dakota HHS · Report abuse of a vulnerable adult","https://www.hhs.nd.gov/adults-and-aging/reporting"],
  ndKids:["North Dakota HHS · Child protection","https://www.hhs.nd.gov/cfs/cps"],
  ndLaw:["N.D.C.C. ch. 25-01.3 · Protection and advocacy (PDF)","https://ndlegis.gov/cencode/t25c01-3.pdf"],
  ndRule:["N.D.A.C. ch. 75-04-01 · Licensing of developmental disabilities programs (PDF)","https://ndlegis.gov/information/acdata/pdf/75-04-01.pdf"],
  ndPolicy:["North Dakota HHS · Policy issuance 18-04, incident reporting, October 2025 (PDF)","https://www.nd.gov/dhs/policymanuals/816/Content/PI's/PI%2018-04%2010.1.2025.pdf"],
  ndTraining:["North Dakota HHS · Policy issuance 18-05, staff training, November 2025 (PDF)","https://www.nd.gov/dhs/policymanuals/816/Content/PI's/PI%2018-05%20%20DD%20training%20policy%20updated%2012%202025.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: call 1-855-462-5465 and press 2, weekdays from 8 a.m. to 5 p.m. Central time. After hours, leave a message with your phone number.",
   "Professionals who suspect abuse, neglect or exploitation of a person with a developmental disability must also report it to the state’s protection and advocacy project (N.D.C.C. ch. 25-01.3).",
   "Children: call the reporting line at 1-833-958-3500, weekdays from 8 a.m. to 5 p.m. Central time.",
   "In an emergency, call 911 first."],
  incidents:[
   "An injury that needs medical care is reported inside the agency immediately. An injury that threatens life, or needs a long hospital stay, also goes to the state immediately (N.D.A.C. ch. 75-04-01).",
   "The provider reports abuse, neglect, exploitation and serious events to Protection and Advocacy within 24 hours. The written report follows in the Therap system within 1 working day of that report.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff who give medication, even over-the-counter or as-needed medication, must first be medication certified. That means passing the medication module, its test and a practicum (PI 18-05).",
   "A licensed medical practitioner watches you give medication and signs off. You are certified again at least once a year.",
   "Give medication only if your agency has trained you for it and authorized you.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["ndAdult","ndLaw","ndKids"],incidents:["ndRule","ndPolicy"],medication:["ndTraining"]}
});
