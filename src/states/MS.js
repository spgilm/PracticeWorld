/** Mississippi: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"MS",name:"Mississippi",checked:"2026-12-21",
 refs:{
  msAPS:["Mississippi DHS · Division of Aging and Adult Services","https://www.mdhs.ms.gov/aging/"],
  msKids:["Child abuse reporting numbers by state (Maryland DHS list)","https://dhs.maryland.gov/child-protective-services/reporting-suspected-child-abuse-or-neglect/local-offices/"],
  ms8:["24 Miss. Code R. 2-15.3 · Report within 8 hours","https://www.law.cornell.edu/regulations/mississippi/24-Miss-Code-R-SS-2-15-3"],
  ms24:["24 Miss. Code R. 2-15.4 · Report within 24 hours","https://www.law.cornell.edu/regulations/mississippi/24-Miss-Code-R-SS-2-15-4"],
  msStandards:["Mississippi DMH · Operational Standards, 2024 (PDF)","https://www.dmh.ms.gov/wp-content/uploads/2024/10/10.22.24-Variance-All-Changes-DMH-2024-Operational-Standards.pdf"]
 },
 rules:{
  abuse:[
   "Vulnerable adults in a private home: call Adult Protective Services at 1-844-437-6282.",
   "In a program certified by the Department of Mental Health (DMH), tell DMH by phone within 8 hours about any suspected abuse, neglect or exploitation. The written report is due within 24 hours.",
   "Telling DMH does not replace other reports the law requires.",
   "Children: call the state child abuse hotline at 1-800-222-8000.",
   "In an emergency, call 911 first."],
  incidents:[
   "Within 8 hours, by phone: a death during services, and suspected abuse, neglect or exploitation.",
   "Within 24 hours: other serious incidents, such as a person leaving unexpectedly, a confirmed medication error or a vehicle accident.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In disability programs, staff without a license may help a person with their medication only after training for it and showing the skills. That help covers simple steps, such as opening a dose packet.",
   "Anything beyond that help needs a nurse or another licensed person."]
 },
 sources:{abuse:["msAPS","ms8","msKids"],incidents:["ms8","ms24"],medication:["msStandards"]}
});
