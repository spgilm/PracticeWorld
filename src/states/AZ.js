/** Arizona: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"AZ",name:"Arizona",checked:"2026-12-22",
 refs:{
  azGuide:["Arizona DDD · Provider quick guide for incident reporting (PDF)","https://des.az.gov/sites/default/files/media/Provider_Quick_Guide_For_Incident_Reporting.pdf"],
  azIntro:["Arizona DDD · Introduction to incidents for providers (PDF)","https://des.az.gov/sites/default/files/Introduction_to_Incidents_and_Incident_Reporting_Expectations_Providers_061020.pdf"],
  azRule:["A.A.C. R6-6-1601 · Reporting abuse and neglect","https://www.law.cornell.edu/regulations/arizona/Ariz-Admin-Code-SS-R6-6-1601"],
  azPolicy:["Arizona DDD · Medical policy 961, incident reporting (PDF)","https://des.az.gov/sites/default/files/media/DDD_Medical_Policy_Manual_961_Incident_Accident_and_Death_Reporting.pdf"],
  azStaff:["A.A.C. R6-6-808 · Staff training in residential settings","https://www.law.cornell.edu/regulations/arizona/Ariz-Admin-Code-SS-R6-6-808"],
  azBulletin:["Arizona DDD · Quality bulletin, medication logs, January 2026 (PDF)","https://des.az.gov/sites/default/files/media/012926_QM_Bulletin_January_2026.pdf"],
  azReport:["Arizona DDD · Reportable incidents, October 2024 (PDF)","https://des.az.gov/sites/default/files/QA_Reportable_Incidents_Presentation_1024.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: call Adult Protective Services at 1-877-767-2385 (877-SOS-ADULT).",
   "Children: call the Department of Child Safety at 1-888-767-2445 (888-SOS-CHILD).",
   "In Division of Developmental Disabilities (DDD) services, step in to protect the person, then tell your supervisor or the district program manager immediately, and write it in the log (R6-6-1601).",
   "In an emergency, call 911 first."],
  incidents:[
   "Incidents are reported to DDD as soon as possible. State policy uses a 24-hour limit for abuse, neglect, deaths, missing people and medication errors in homes.",
   "For the most serious events, the provider calls DDD immediately at 1-855-375-1403. A written report is due no later than the next business day.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In group homes, staff are trained to give medication if the people living there need it (R6-6-808).",
   "The medication log shows the person’s name, the medication, the dose, the date and time, how it was given and your signature."]
 },
 sources:{abuse:["azGuide","azRule"],incidents:["azPolicy","azIntro","azReport"],medication:["azStaff","azBulletin"]}
});
