/** Wyoming: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"WY",name:"Wyoming",checked:"2026-12-21",
 refs:{
  wyHCBS:["Wyoming Department of Health · Home and community-based services","https://health.wyo.gov/healthcarefin/hcbs/"],
  wyDFS:["Wyoming DFS · Report abuse, neglect or exploitation","https://dfs.wyo.gov/i-need-to-report/abuse-neglect-exploitation/"],
  wyIncident:["Wyo. Medicaid Rules ch. 45, § 20 · Notification of incidents","https://www.law.cornell.edu/regulations/wyoming/048-45-Wyo-Code-R-SS-45-20"],
  wyMeds:["Wyoming Department of Health · DD waivers and Medication Assistance Training","https://health.wyo.gov/healthcarefin/dd/"]
 },
 rules:{
  abuse:[
   "Anyone who suspects abuse, neglect or exploitation of a child or a vulnerable adult must report it. Contact the local Department of Family Services (DFS) office or law enforcement. The DFS main number is 1-800-457-3659.",
   "Keep your county’s number, including the one for nights and weekends, where every shift can find it.",
   "In an emergency, call 911 first."],
  incidents:[
   "In DD waiver services, make sure everyone is safe, then report suspected abuse immediately to the state, Protection and Advocacy, the case manager, the legal representative and law enforcement (ch. 45, § 20).",
   "Events such as police involvement are due within 1 business day. Medication errors are due within 3 business days.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Anyone who helps with medication during DD waiver services must be certified in the state’s Medication Assistance Training (MAT).",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["wyHCBS","wyDFS"],incidents:["wyIncident"],medication:["wyMeds"]}
});
