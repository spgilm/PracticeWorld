/** Michigan: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MI",name:"Michigan",checked:"2026-12-22",
 refs:{
  miReport:["Michigan DHHS · Report abuse and neglect","https://www.michigan.gov/mdhhs/adult-child-serv/abuse-neglect"],
  miAdult:["MCL 400.11a · Reporting abuse of an adult","https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-400-11a"],
  miChild:["MCL 722.623 · Reporting child abuse","https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-722-623"],
  miAFC:["Mich. Admin. Code R 400.14311 · Incidents in adult foster care homes","https://www.law.cornell.edu/regulations/michigan/Mich-Admin-Code-R-400-14311"],
  miMeds:["Mich. Admin. Code R 330.7158 · Medication","https://www.law.cornell.edu/regulations/michigan/Mich-Admin-Code-R-330-7158"],
  miAFCmeds:["Mich. Admin. Code R 400.14312 · Medication in adult foster care homes","https://www.law.cornell.edu/regulations/michigan/Mich-Admin-Code-R-400-14312"],
  miRights:["Michigan DHHS · Reporting requirements for abuse and neglect, DCH-0727 (PDF)","https://www.michigan.gov/documents/mdhhs/DCH-0727_624151_7.pdf"]
 },
 rules:{
  abuse:[
   "Call 1-855-444-3911 at any time, day or night. The same number takes reports about any child or adult.",
   "Health care, mental health and social services workers must report suspected abuse of an adult immediately, by phone or another way (MCL 400.11a).",
   "Children: after you call, mandated reporters send a written report within 72 hours (MCL 722.623).",
   "In an emergency, call 911 first."],
  incidents:[
   "Licensed adult foster care homes tell the resident’s representative within 48 hours after an unexpected death or an unexpected hospital stay (R 400.14311).",
   "In community mental health programs, tell the recipient rights office about abuse or neglect right away. The written incident report is due before your shift ends.",
   "An incident report never replaces an abuse report."],
  medication:[
   "If a person can’t take their own medication, staff who are qualified and trained must give it or supervise it (R 330.7158).",
   "We could not confirm one statewide medication certificate for disability staff.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["miReport","miAdult","miChild"],incidents:["miAFC","miRights"],medication:["miMeds","miAFCmeds"]}
});
