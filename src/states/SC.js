/** South Carolina: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"SC",name:"South Carolina",checked:"2026-12-21",
 refs:{
  scReport:["SC DDSN · Reporting abuse, neglect or exploitation","https://ddsn.sc.gov/reporting-abuse-neglect-or-exploitation"],
  scOIDD:["SC BHDD-OIDD · Abuse, neglect and exploitation","https://bhdd.sc.gov/office-intellectual-and-developmental-disabilities/resources/abuse-neglect-exploitation"],
  scIncidents:["SC DDSN · Incident management","https://ddsn.sc.gov/incident-management"],
  scMeds:["SC DDSN · Residential review indicators, FY26 (PDF)","https://ddsn.sc.gov/sites/ddsn/files/PublicDocuments/Contract%20Compliance%20Activities/FY26%20Residential%20Habilitation%20ACIS%20Indicators%201.pdf"]
 },
 rules:{
  abuse:[
   "Adults in a residential program of the state disability agency (BHDD-OIDD, formerly DDSN): call SLED at 1-866-200-6066 immediately, and no later than 24 hours.",
   "All other adults, and all children: call the DSS hotline at 1-888-227-3487 (1-888-CARE4US), 24 hours a day.",
   "In an emergency, call 911 first."],
  incidents:[
   "Critical incidents go into the state’s Incident Management System within 24 hours or the next business day. The final report is due within 10 business days.",
   "Tell your supervisor right away, so your agency can meet the deadline.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish Medication Technician training before giving any medication (DDSN directive 603-13-DD).",
   "Medication Technicians take a refresher every year."]
 },
 sources:{abuse:["scReport","scOIDD"],incidents:["scIncidents"],medication:["scMeds"]}
});
