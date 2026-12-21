/** Utah: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"UT",name:"Utah",checked:"2026-12-21",
 refs:{
  utAPS:["Utah · Adult Protective Services","https://daas.utah.gov/adult-protective-services/"],
  utKids:["Utah · Child and Family Services","https://dcfs.utah.gov/"],
  utIncident:["Utah Admin. Code R501-23-11 · Critical incidents, DSPD certified providers","https://www.law.cornell.edu/regulations/utah/Utah-Admin-Code-R501-23-11"],
  utSelf:["Utah Admin. Code R539-5-6 · Incident reports, self-administered services","https://regulations.justia.com/states/utah/human-services/title-r539/rule-r539-5/section-r539-5-6"],
  utTraining:["Utah Admin. Code R501-1-16 · Staff training","https://www.law.cornell.edu/regulations/utah/Utah-Admin-Code-R501-1-16"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: call Adult Protective Services at 1-800-371-7897, weekdays from 8:00 a.m. to 5:00 p.m., or report online at any hour.",
   "Children: call the child abuse hotline at 1-855-323-3237, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "Certified providers enter critical incidents in the state’s online system within 1 business day, and tell the guardian within 24 hours (R501-23-11).",
   "If a person hires their own staff, the support coordinator is told within 24 hours (R539-5-6).",
   "An incident report never replaces an abuse report."],
  medication:[
   "In licensed programs that give medication, staff are trained to do it before they work alone (R501-1-16).",
   "We could not confirm one statewide medication certificate for disability staff.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["utAPS","utKids"],incidents:["utIncident","utSelf"],medication:["utTraining"]}
});
