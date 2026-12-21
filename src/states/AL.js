/** Alabama: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"AL",name:"Alabama",checked:"2026-12-21",
 refs:{
  alAPS:["Alabama DHR · Adult Protective Services","https://dhr.alabama.gov/adult-protective-services/"],
  alKids:["Alabama DHR · Report child abuse or neglect","https://dhr.alabama.gov/child-protective-services/child-abuse-neglect-reporting/"],
  alIPMS:["Alabama DMH · Incident Prevention and Management System manual, August 2026 (PDF)","https://mh.alabama.gov/wp-content/uploads/2026/07/2026.08-ADMH-DDD-IPMS-Manual.pdf"],
  alMAC:["Ala. Admin. Code r. 610-X-7-.06 · Mental health residential programs","https://www.law.cornell.edu/regulations/alabama/Ala-Admin-Code-r-610-X-7-.06"]
 },
 rules:{
  abuse:[
   "Any caregiver who suspects abuse, neglect or exploitation of an adult with an intellectual or developmental disability must report it to the Department of Human Resources (DHR).",
   "Call the Adult Abuse Hotline at 1-800-458-7214, or the county DHR office.",
   "Children: call the county DHR office or local law enforcement. Don’t report by email.",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents go into the state’s Therap system. Every fall is reportable, even without an injury.",
   "Some incidents need an immediate phone call to the Regional Incident Manager. A natural death is reported within 24 hours.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In certified community programs, unlicensed staff give medication only as Medication Assistance Certified (MAC) workers under a delegating nurse. Training is the state’s online course, at least 8 hours of class and a skills check (610-X-7-.06).",
   "Your skills are checked again every year."]
 },
 sources:{abuse:["alAPS","alIPMS","alKids"],incidents:["alIPMS"],medication:["alMAC"]}
});
