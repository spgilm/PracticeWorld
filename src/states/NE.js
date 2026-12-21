/** Nebraska: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NE",name:"Nebraska",checked:"2026-12-21",
 refs:{
  neAdult:["Nebraska DHHS · Adult Protective Services","https://dhhs.ne.gov/Pages/Adult-Protective-Services.aspx"],
  neKids:["Nebraska DHHS · Child abuse","https://dhhs.ne.gov/Pages/Child-Abuse.aspx"],
  neAide:["Nebraska DHHS · Medication Aide","https://dhhs.ne.gov/licensure/Pages/Medication-Aide.aspx"]
 },
 rules:{
  abuse:[
   "Call the Abuse and Neglect Hotline at 1-800-652-1999. The same number takes reports about children and about vulnerable adults. You can also report online.",
   "In an emergency, call 911 first."],
  incidents:[
   "We could not confirm an exact time limit. Report right away and follow your agency’s policy.",
   "Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication as a Medication Aide. You must be at least 18 and show 10 skills. A version of the course with 40 hours and a state exam lets you work in any setting.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["neAdult","neKids"],incidents:["neAdult"],medication:["neAide"]}
});
