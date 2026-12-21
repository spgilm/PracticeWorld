/** Pennsylvania: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"PA",name:"Pennsylvania",checked:"2026-12-21",
 refs:{
  paAPS:["PA DHS · Report abuse of an adult with a disability","https://www.pa.gov/services/dhs/report-abuse-of-an-adult-with-a-disability.html"],
  paHotline:["PA DHS · Adult Protective Services contact","https://www.dhs.pa.gov/contact/DHS-Offices/Pages/Adult-Protective-Services.aspx"],
  paForm:["PA DHS · Mandatory abuse reporting form instructions (PDF)","https://www.dhs.pa.gov/about/Fraud-And-Abuse/Documents/70%20form%20instructions.pdf"],
  paChild:["PA DHS · Report suspected abuse or neglect","https://www.pa.gov/agencies/dhs/report-abuse.html"],
  pa401:["55 Pa. Code § 6100.401 · Types of incidents and timelines","https://www.law.cornell.edu/regulations/pennsylvania/55-Pa-Code-SS-6100-401"],
  paEIM:["PA ODP · EIM training: incident final section (PDF)","https://www.hcsis.state.pa.us/HCSISLMS/custom/uploads/courseware/2500/Reporting%20an%20Individual%20Incident%20Final%20Section%20Overview%206100%20Regs%20Final.pdf"],
  pa468:["55 Pa. Code § 6100.468 · Medication administration training","https://regulations.justia.com/states/pennsylvania/title-55/part-viii/subpart-c/chapter-6100/medication-administration/section-6100-468"],
  paMedProgram:["PA DHS · Medication Administration Training Program","https://www.pa.gov/agencies/dhs/resources/for-providers/medication-administration-training-program.html"]
 },
 rules:{
  abuse:[
   "Adults with a disability ages 18 to 59, and adults 60 and over: call the statewide Protective Services Hotline at 1-800-490-8505, 24 hours a day, 7 days a week.",
   "Employees and administrators of a facility who suspect abuse must make an oral report right away, then a written report within 48 hours.",
   "For sexual abuse, serious injury, serious bodily injury or a suspicious death, also call local law enforcement and the DHS mandatory abuse reporting line, 717-265-7887 (option 3), right away.",
   "Children: call ChildLine at 1-800-932-0313, 24 hours a day.",
   "In an emergency, call 911 first."],
  incidents:[
   "Providers report incidents in the Department’s information system within 24 hours of when a staff person discovers them (55 Pa. Code § 6100.401).",
   "The final section of the incident report is due within 30 days of discovery, unless an extension is requested.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff may give medication only after finishing the Department’s medication administration course (55 Pa. Code § 6100.468).",
   "Insulin injections need extra training beyond the basic course. Follow your agency’s policy."]
 },
 sources:{abuse:["paAPS","paHotline","paForm","paChild"],incidents:["pa401","paEIM"],medication:["pa468","paMedProgram"]}
});
