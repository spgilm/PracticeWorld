/** West Virginia: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"WV",name:"West Virginia",checked:"2026-12-21",
 refs:{
  wvIntake:["West Virginia BSS · Centralized Intake for abuse and neglect","https://bss.wv.gov/centralized-intake-abuse-and-neglect"],
  wvLaw:["W. Va. Code § 9-6-11 · Reporting adult abuse, neglect or exploitation","https://code.wvlegislature.gov/9-6-11/"],
  wvIMS:["Medicaid.gov · West Virginia health and welfare review (PDF)","https://www.medicaid.gov/sites/default/files/2024-04/WV-hw-summary-rpt.pdf"],
  wvAMAP:["West Virginia OHFLAC · Approved Medication Assistive Personnel","https://ohflac.wvdhhr.org/Programs/AM.html"],
  wvCode:["W. Va. Code § 16B-10-2 · Medication by unlicensed personnel","https://code.wvlegislature.gov/16B-10-2/"]
 },
 rules:{
  abuse:[
   "Call Centralized Intake at 1-800-352-6513 to report abuse, neglect or exploitation of an adult or a child.",
   "Children: mandated reporters report immediately, and no later than 24 hours after suspecting abuse. Serious physical abuse is also reported to the State Police.",
   "Adults: report immediately, and no later than 48 hours after suspecting abuse, neglect or financial exploitation (W. Va. Code § 9-6-11). Mandated reporters also fill out the APS Mandatory Reporting Form.",
   "In an emergency, call 911 first."],
  incidents:[
   "Waiver providers enter incidents in the state’s Incident Management System within 24 hours of learning about them.",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license give medication only as Approved Medication Assistive Personnel (AMAP).",
   "AMAP staff are trained by an approved registered nurse and work under a registered nurse’s supervision."]
 },
 sources:{abuse:["wvIntake","wvLaw"],incidents:["wvIMS"],medication:["wvAMAP","wvCode"]}
});
