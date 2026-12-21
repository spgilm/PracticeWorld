/** Ohio: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"OH",name:"Ohio",checked:"2026-12-21",
 refs:{
  ohMUI:["OAC 5123-17-02 · Major unusual incidents","https://codes.ohio.gov/ohio-administrative-code/rule-5123-17-02"],
  ohAPS:["Ohio · Adult Protective Services reporting","https://aps.jfs.ohio.gov/"],
  ohMeds:["OAC 5123-6-03 · Who may give medication","https://codes.ohio.gov/ohio-administrative-code/rule-5123-6-03"],
  ohCert:["OAC 5123-6-06 · Medication training and certification","https://codes.ohio.gov/ohio-administrative-code/rule-5123-6-06"]
 },
 rules:{
  abuse:[
   "Developmental disabilities staff report suspected abuse or neglect immediately to the person their agency names, or to the county board of developmental disabilities. The county board takes reports 24 hours a day, 7 days a week (OAC 5123-17-02).",
   "Other adults: call Adult Protective Services at 1-855-644-6277 (855-OHIO-APS).",
   "Children, and people under 21 with a disability: the local public children services agency is told immediately.",
   "In an emergency, call 911 first."],
  incidents:[
   "For the most serious events, called major unusual incidents, the agency tells the county board as soon as possible, and no later than 4 hours after finding out.",
   "The written incident report is due by 3 p.m. on the next working day.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license need state certification to give prescribed medication. The first course is at least 14 hours of class.",
   "Medication by feeding tube, and insulin, need a separate certification and a nurse who delegates the task."]
 },
 sources:{abuse:["ohMUI","ohAPS"],incidents:["ohMUI"],medication:["ohCert","ohMeds"]}
});
