/** Maine: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"ME",name:"Maine",checked:"2026-12-21",
 refs:{
  meReport:["Maine DHHS · Report abuse, neglect or exploitation (APS)","https://www.maine.gov/dhhs/oads/get-support/aps/report-abuse-neglect-exploitation"],
  meMandated:["Maine DHHS · Who are APS mandated reporters?","https://maine.gov/dhhs/oads/get-support/aps/mandated-reporters"],
  meLaw:["22 M.R.S. § 3477 · Persons mandated to report","https://legislature.maine.gov/statutes/22/title22sec3477.html"],
  meIntake:["10-149 C.M.R. ch. 1, § 2 · Reporting to APS Central Intake","https://www.law.cornell.edu/regulations/maine/10-149-C-M-R-ch-1-SS-2"],
  meAPS:["Maine DHHS · Adult Protective Services","https://maine.gov/dhhs/oads/get-support/aps"],
  meEvents:["Maine DHHS · Reportable Events (adults with intellectual disability and autism)","https://maine.gov/dhhs/oads/providers/adults-with-intellectual-disability-and-autism/reportable-events"],
  meRule12:["14-197 C.M.R. ch. 12 · Reportable Events System","https://www.maine.gov/sos/sites/maine.gov.sos/files/content/assets/197c012.docx"],
  meRights:["34-B M.R.S. § 5604-A · Duty to report incidents and rights violations","https://legislature.maine.gov/legis/statutes/34-B/title34-Bsec5604-A.html"],
  meCRMA:["Maine DHHS · Certified Residential Medication Aide (CRMA)","https://gateway.maine.gov/dhhs-apps/assisted/crma_overview.asp"]
 },
 rules:{
  abuse:[
   "Mandated reporters, including anyone who cares for an incapacitated or dependent adult, must report suspected abuse, neglect or exploitation to Adult Protective Services immediately (22 M.R.S. § 3477).",
   "Mandated reporters must call APS at 1-800-624-8404, 24 hours a day. Use Maine Relay 711 if needed. The online form is for people who are not mandated reporters.",
   "No employer or supervisor may make you ask permission before you report (10-149 C.M.R. ch. 1).",
   "Children under 18: call the Office of Child and Family Services at 1-800-452-1999.",
   "Mandated reporters must take approved mandated reporter training at least once every 4 years.",
   "In an emergency, call 911 first."],
  incidents:[
   "In developmental services, report Reportable Events, such as an emergency room visit, a serious injury, a serious medication error, a missing person or an emergency restraint, in the Reportable Events system as soon as possible and within 1 business day (14-197 C.M.R. ch. 12).",
   "A Reportable Event report does not replace a report to APS or to law enforcement.",
   "Report a possible rights violation of a person with an intellectual disability or autism promptly to the state’s protection and advocacy agency (34-B M.R.S. § 5604-A)."],
  medication:[
   "In Maine residential care settings, unlicensed staff give medication only after a Department-approved course, such as the Certified Residential Medication Aide (CRMA) course.",
   "Some homes for people with intellectual and developmental disabilities are approved to use other training. Follow your agency’s policy."]
 },
 sources:{abuse:["meReport","meMandated","meLaw","meIntake","meAPS"],incidents:["meEvents","meRule12","meRights"],medication:["meCRMA"]}
});
