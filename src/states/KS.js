/** Kansas: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"KS",name:"Kansas",checked:"2026-12-21",
 refs:{
  ksReport:["Kansas DCF · Prevention and Protection Services","https://www.dcf.ks.gov/services/PPS/Pages/PPSservices.aspx"],
  ksRule:["K.A.R. 30-63-28 · Abuse, neglect and exploitation","https://www.law.cornell.edu/regulations/kansas/K-A-R-30-63-28"],
  ksHealth:["K.A.R. 30-63-24 · Health care in community services","https://www.law.cornell.edu/regulations/kansas/K-A-R-30-63-24"],
  ksNurse:["K.S.A. 65-1124 · Tasks a nurse may delegate","https://ksrevisor.gov/statutes/chapters/ch65/065_011_0024.html"]
 },
 rules:{
  abuse:[
   "Call 1-800-922-5330. The same number takes reports about children and about adults.",
   "In developmental disability services, report immediately, either straight to the state or the way your agency’s written policy says (K.A.R. 30-63-28). First make sure the person is safe.",
   "In an emergency, call 911 first."],
  incidents:[
   "We could not confirm an exact time limit. Report right away and follow your agency’s policy.",
   "Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only the way the state nursing law allows, with a licensed nurse delegating the task (K.A.R. 30-63-24, K.S.A. 65-1124).",
   "Give medication only if your agency has trained you for it and authorized you."]
 },
 sources:{abuse:["ksReport","ksRule"],incidents:["ksRule"],medication:["ksHealth","ksNurse"]}
});
