/** Oklahoma: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"OK",name:"Oklahoma",checked:"2026-12-21",
 refs:{
  okReport:["Oklahoma Human Services · Report abuse","https://oklahoma.gov/okdhs/services/reportabuse.html"],
  okIR:["OAC 340:100-3-34 · Incident reporting","https://www.law.cornell.edu/regulations/oklahoma/OAC-340-100-3-34"],
  okMAT:["OAC 340:100-3-38.10 · Medication administration training","https://www.law.cornell.edu/regulations/oklahoma/OAC-340-100-3-38.10"],
  okRes:["OAC 340:100-3-38.1 · Training for residential staff","https://www.law.cornell.edu/regulations/oklahoma/OAC-340-100-3-38.1"]
 },
 rules:{
  abuse:[
   "Call the Abuse and Neglect Hotline at 1-800-522-3511. It takes reports about children and about vulnerable adults. For adults, you can also report at OKHotline.org.",
   "In disability services, suspected maltreatment is reported to the investigating office immediately (OAC 340:100-3-34).",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents are reported in the state’s Provider Reporting System within 1 business day. Non-critical incidents are due within 3 business days.",
   "The state was updating this rule in 2026. Check the current time limits with your agency.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff must be certified in a state-approved medication administration course before giving medication or helping with a person’s medication plan (OAC 340:100-3-38.10).",
   "If your certification has expired, don’t give medication until it is renewed."]
 },
 sources:{abuse:["okReport","okIR"],incidents:["okIR"],medication:["okMAT","okRes"]}
});
