/** Kansas: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"KS",name:"Kansas",checked:"2026-12-22",
 refs:{
  ksReport:["Kansas DCF · Prevention and Protection Services","https://www.dcf.ks.gov/services/PPS/Pages/PPSservices.aspx"],
  ksRule:["K.A.R. 30-63-28 · Abuse, neglect and exploitation","https://www.law.cornell.edu/regulations/kansas/K-A-R-30-63-28"],
  ksHealth:["K.A.R. 30-63-24 · Health care in community services","https://www.law.cornell.edu/regulations/kansas/K-A-R-30-63-24"],
  ksNurse:["K.S.A. 65-1124 · Tasks a nurse may delegate","https://ksrevisor.gov/statutes/chapters/ch65/065_011_0024.html"],
  ksAIR:["Kansas KDADS · Adverse incident reporting policy E2024-052 (PDF)","https://kdads.ks.gov/home/showpublisheddocument/3442/638593953472330000"]
 },
 rules:{
  abuse:[
   "Call 1-800-922-5330. The same number takes reports about children and about adults.",
   "In developmental disability services, report immediately, either straight to the state or the way your agency’s written policy says (K.A.R. 30-63-28). First make sure the person is safe.",
   "In an emergency, call 911 first."],
  incidents:[
   "In waiver services, an adverse incident goes into the state’s online AIR system within 24 hours of finding out (KDADS policy E2024-052).",
   "The report is due no matter where the incident happened.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only the way the state nursing law allows, with a licensed nurse delegating the task (K.A.R. 30-63-24, K.S.A. 65-1124).",
   "Give medication only if your agency has trained you for it and authorized you."]
 },
 sources:{abuse:["ksReport","ksRule"],incidents:["ksRule","ksAIR"],medication:["ksHealth","ksNurse"]}
});
