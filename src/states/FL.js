/** Florida: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"FL",name:"Florida",checked:"2026-12-21",
 refs:{
  flAPD:["Florida APD · Incident reporting","https://apd.myflorida.com/providersupports/incidentreporting.htm"],
  flZero:["Fla. Admin. Code 65G-2.010 · Resident protections","https://www.law.cornell.edu/regulations/florida/Fla-Admin-Code-Ann-R-65G-2-010"],
  flForm:["Florida APD · Incident reporting form, December 2025 (PDF)","https://apd.myflorida.com/resources/notices/APD%20Incident%20Reporting%20Form%20OP%203-0006%20(December%202025).pdf"],
  flMeds:["Fla. Stat. § 393.506 · Medication by direct service providers","https://law.justia.com/codes/florida/title-xxix/chapter-393/section-393-506/"]
 },
 rules:{
  abuse:[
   "Call the Florida Abuse Hotline at 1-800-962-2873 (1-800-96-ABUSE) immediately. It takes reports about children and about vulnerable adults.",
   "TDD line for people who are deaf or hard of hearing: 1-800-453-5145.",
   "In an emergency, call 911 first."],
  incidents:[
   "The current APD form says to report critical incidents within 4 hours, and other reportable incidents within 1 business day.",
   "Some published copies of the rule still say 1 hour for critical incidents. Report right away and follow your agency’s policy.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish the state’s first medication course, 6 hours long, and be validated as competent before giving medication or supervising someone who takes their own (§ 393.506).",
   "Only give medication in the ways you were trained and validated to give it."]
 },
 sources:{abuse:["flAPD","flZero"],incidents:["flForm","flAPD"],medication:["flMeds"]}
});
