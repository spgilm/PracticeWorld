/** Nebraska: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"NE",name:"Nebraska",checked:"2026-12-22",
 refs:{
  neAdult:["Nebraska DHHS · Adult Protective Services","https://dhhs.ne.gov/Pages/Adult-Protective-Services.aspx"],
  neKids:["Nebraska DHHS · Child abuse","https://dhhs.ne.gov/Pages/Child-Abuse.aspx"],
  neAide:["Nebraska DHHS · Medication Aide","https://dhhs.ne.gov/licensure/Pages/Medication-Aide.aspx"],
  neGER:["Nebraska DHHS · Incident reporting introduction, 2022 (PDF)","https://dhhs.ne.gov/DD%20Documents/10.25.22%20LHC%20and%20NE%20DHHS%20Introduction.pdf"]
 },
 rules:{
  abuse:[
   "Call the Abuse and Neglect Hotline at 1-800-652-1999. The same number takes reports about children and about vulnerable adults. You can also report online.",
   "In an emergency, call 911 first."],
  incidents:[
   "State training from 2022 says to tell the person’s Service Coordinator as soon as possible. A report then goes into the state’s system within 24 hours. Check that this is still the rule.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication as a Medication Aide. You must be at least 18 and show 10 skills. A version of the course with 40 hours and a state exam lets you work in any setting.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["neAdult","neKids"],incidents:["neAdult","neGER"],medication:["neAide"]}
});
