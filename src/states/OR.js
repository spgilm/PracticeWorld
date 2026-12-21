/** Oregon: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"OR",name:"Oregon",checked:"2026-12-21",
 refs:{
  orReport:["Oregon ODHS · Report abuse or neglect","https://www.oregon.gov/odhs/report-abuse/pages/default.aspx"],
  orRule:["OAR 411-323-0063 · Abuse and incident reporting","https://www.law.cornell.edu/regulations/oregon/Or-Admin-Code-SS-411-323-0063"],
  orMeds:["OAR 411-325-0120 · Medical services in 24-hour homes","https://www.law.cornell.edu/regulations/oregon/Or-Admin-Code-SS-411-325-0120"]
 },
 rules:{
  abuse:[
   "Call 1-855-503-7233 (855-503-SAFE), 24 hours a day, 365 days a year. The same number takes reports about children and adults.",
   "In developmental disabilities services, report immediately. The duty is yours personally, even if a coworker or your agency already reported it (OAR 411-323-0063).",
   "In an emergency, call 911 first."],
  incidents:[
   "A serious illness, a serious injury, a death or an emergency physical restraint: tell the case management office immediately, and no later than 1 business day.",
   "If a person is missing, tell their representative and law enforcement immediately.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Every medication goes on the person’s medication administration record (MAR), with the date, the time, the dose and your signature (OAR 411-325-0120).",
   "We could not confirm one statewide medication certificate for disability staff.",
   "Give medication only if your agency has trained you for it and authorized you."]
 },
 sources:{abuse:["orReport","orRule"],incidents:["orRule"],medication:["orMeds"]}
});
