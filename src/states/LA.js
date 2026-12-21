/** Louisiana: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"LA",name:"Louisiana",checked:"2026-12-21",
 refs:{
  laAPS:["Louisiana LDH · Adult Protective Services","https://ldh.la.gov/office-of-aging-and-adult-services/adult-protective-services"],
  laKids:["Louisiana DCFS · Reporting child abuse and neglect","https://dcfs.louisiana.gov/child-welfare/reporting-child-abuse-neglect/"],
  laF5:["Louisiana OIDD · Critical incident reporting, October 2026 (PDF)","https://ldh.la.gov/assets/docs/OIDD/Critical-Incident-Reporting/CriticalIncidentReportingF5andSIMS102626.pdf"],
  laTraining:["La. Admin. Code tit. 48, § I-9245 · Medication training","https://www.law.cornell.edu/regulations/louisiana/La-Admin-Code-tit-48-SS-I-9245"],
  laAnnual:["La. Admin. Code tit. 48, § I-9247 · Yearly competency check","https://www.law.cornell.edu/regulations/louisiana/La-Admin-Code-tit-48-SS-I-9247"]
 },
 rules:{
  abuse:[
   "Adults ages 18 to 59: call Adult Protective Services at 1-800-898-4910, 24 hours a day, 7 days a week.",
   "Adults 60 and over: call Elderly Protective Services at 1-833-577-6532.",
   "Children: call the child abuse hotline at 1-855-452-5437 (1-855-4LA-KIDS), 24 hours a day.",
   "Call right away. Not reporting abuse or neglect of an adult within 24 hours of learning about it is against the law.",
   "In an emergency, call 911 first."],
  incidents:[
   "In waiver services, report critical incidents as soon as possible, and no later than 24 hours. That includes every emergency room, urgent care or hospital visit.",
   "Agencies enter critical incidents in the state’s SIMS system.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Direct service workers need 16 hours of medication training, plus training from a registered nurse for each person they support (LAC 48:I.9245).",
   "A registered nurse checks your skills again every year (LAC 48:I.9247)."]
 },
 sources:{abuse:["laAPS","laKids","laF5"],incidents:["laF5"],medication:["laTraining","laAnnual"]}
});
