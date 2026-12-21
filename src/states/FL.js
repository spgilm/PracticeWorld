/** Florida: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"FL",name:"Florida",checked:"2026-12-21",
 refs:{
  flHotline:["Florida DCF · Florida Abuse Hotline","https://www.myflfamilies.com/services/abuse/abuse-hotline"],
  flLaw:["Fla. Stat. § 415.1034 · Mandatory reporting, vulnerable adults","https://www.flsenate.gov/Laws/Statutes/2026/415.1034"],
  flRule:["Fla. Admin. Code 65G-2.010 · Incidents in licensed homes","https://www.law.cornell.edu/regulations/florida/Fla-Admin-Code-Ann-R-65G-2-010"],
  flMeds:["Fla. Stat. § 393.506 · Medication by direct service providers","https://www.flsenate.gov/Laws/Statutes/2026/393.506"]
 },
 rules:{
  abuse:[
   "Call the Florida Abuse Hotline at 1-800-962-2873 (1-800-96-ABUSE) immediately, 24 hours a day, 7 days a week. It takes reports about children and about vulnerable adults.",
   "You can also report online on the hotline’s web page.",
   "In an emergency, call 911 first."],
  incidents:[
   "In licensed homes, tell the APD Regional Office about a critical incident by phone or in person within 1 hour of learning about it. The written form is due within 1 business day (65G-2.010).",
   "APD’s newer form may allow more time. Use the shorter limit unless your agency tells you otherwise.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish the state’s first medication course, at least 6 hours long, and be validated as competent before giving medication or supervising someone who takes their own (§ 393.506).",
   "You are checked for each way of giving medication. Medication by mouth, feeding tube, eye, rectum or inhaler needs a new check every year."]
 },
 sources:{abuse:["flHotline","flLaw"],incidents:["flRule"],medication:["flMeds"]}
});
