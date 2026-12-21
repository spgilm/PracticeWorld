/** Iowa: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"IA",name:"Iowa",checked:"2026-12-21",
 refs:{
  iaReport:["Iowa HHS · Report abuse","https://hhs.iowa.gov/report-abuse-fraud"],
  iaLaw:["Iowa Code § 235B.3 · Dependent adult abuse reports (PDF)","https://www.legis.iowa.gov/docs/code/2026/235B.3.pdf"],
  iaIncident:["Iowa Admin. Code r. 441-77.25 · Waiver providers and incidents","https://www.law.cornell.edu/regulations/iowa/Iowa-Admin-Code-r-441-77-25"]
 },
 rules:{
  abuse:[
   "Call 1-800-362-2178, 24 hours a day. The same number takes reports about children and about dependent adults.",
   "For a dependent adult, staff who must report tell the state immediately, and also tell the person in charge (§ 235B.3).",
   "In an emergency, call 911 first."],
  incidents:[
   "For a major incident in waiver services, tell your supervisor, the guardian and the case manager by the end of the next calendar day (441-77.25).",
   "A major incident is one that needs a doctor’s treatment or a hospital stay, for example.",
   "An incident report never replaces an abuse report."],
  medication:[
   "We could not confirm one statewide medication certificate for disability staff.",
   "Give medication only if your agency has trained you for it and authorized you.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["iaReport","iaLaw"],incidents:["iaIncident"],medication:["iaIncident"]}
});
