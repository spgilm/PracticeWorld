/** Texas: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"TX",name:"Texas",checked:"2026-12-21",
 refs:{
  txANE:["26 Tex. Admin. Code § 565.31 · Abuse, neglect and exploitation (HCS)","https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-565-31"],
  txDFPS:["Texas DFPS · Report abuse","https://www.dfps.texas.gov/Contact_Us/report_abuse.asp"],
  txNew:["Texas Register, November 20, 2026 · Proposed HCS rule changes","https://www.sos.state.tx.us/texreg/archive/November202026/Proposed%20Rules/26.HEALTH%20AND%20HUMAN%20SERVICES.html"],
  txQuality:["26 Tex. Admin. Code § 565.25 · Programmatic requirements (HCS)","https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-565-25"],
  txMeds:["26 Tex. Admin. Code § 565.23 · Residential requirements (HCS)","https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-565-23"]
 },
 rules:{
  abuse:[
   "In the Home and Community-based Services (HCS) program, report immediately, and no later than 1 hour after you know or suspect abuse, neglect or exploitation. The rule gives 1-800-647-7418 (26 TAC § 565.31).",
   "In November 2026 the state proposed sending these reports to its Complaint and Incident Intake line, 1-800-458-9858, instead. Ask your agency which number to use now.",
   "Children, and adults living at home: call the Texas Abuse Hotline at 1-800-252-5400, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "HCS agencies enter critical incident data in the state’s system by the end of the next month (26 TAC § 565.25). Your own report to your supervisor is due right away.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In HCS homes, staff who give medication must be trained and delegated by a registered nurse (26 TAC § 565.23).",
   "Know each person’s medications, and write down what you give when you give it."]
 },
 sources:{abuse:["txANE","txNew","txDFPS"],incidents:["txQuality"],medication:["txMeds"]}
});
