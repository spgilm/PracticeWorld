/** Missouri: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MO",name:"Missouri",checked:"2026-12-21",
 refs:{
  moAPS:["Missouri DHSS · Adult Abuse and Neglect Hotline","https://health.mo.gov/report-adult-abuse/stop-adult-abuse"],
  moKids:["Missouri DSS · Child Abuse and Neglect Hotline","https://dss.mo.gov/cd/keeping-kids-safe/can"],
  moEvents:["9 CSR 10-5.206 · Reporting events in DMH programs","https://www.law.cornell.edu/regulations/missouri/9-CSR-10-5-206"],
  moMeds:["9 CSR 45-3.070 · Certified medication aides","https://www.law.cornell.edu/regulations/missouri/9-CSR-45-3-070"]
 },
 rules:{
  abuse:[
   "Adults: call the Adult Abuse and Neglect Hotline at 1-800-392-0210, every day from 7 a.m. to 8 p.m., or report online.",
   "In Department of Mental Health (DMH) programs, suspected abuse, neglect or misuse of a person’s money is also reported to DMH immediately (9 CSR 10-5.206).",
   "Children: call the Child Abuse and Neglect Hotline at 1-800-392-3738, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "Serious events in DMH programs need an immediate notice, including on nights and weekends. The guardian is told as soon as possible, and no later than 24 hours.",
   "Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In DMH residential and day programs, only a nurse, a doctor or a certified medication technician or aide gives medication or supervises someone taking their own (9 CSR 45-3.070).",
   "The medication aide course does not cover injections."]
 },
 sources:{abuse:["moAPS","moEvents","moKids"],incidents:["moEvents"],medication:["moMeds"]}
});
