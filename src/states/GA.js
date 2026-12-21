/** Georgia: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"GA",name:"Georgia",checked:"2026-12-21",
 refs:{
  gaAPS:["Georgia DAS · Adult Protective Services","https://aging.georgia.gov/node/568"],
  gaReport:["Georgia.gov · Report elder abuse","https://georgia.gov/node/29381"],
  gaKids:["Georgia DECAL · Required reporting of child abuse (PDF)","https://www.decal.ga.gov/documents/attachments/tipofthemonthRequiredReporting.pdf"],
  gaIncidents:["Georgia DBHDD · Incident reporting","https://dbhdd.georgia.gov/node/654"],
  gaTraining:["Georgia DBHDD · Critical incident reporting training for DD providers","https://dbhdd.georgia.gov/document/document/critical-incident-reporting-training-dd-providers/download"],
  gaProxy:["Ga. Comp. R. & Regs. 111-8-100-.05 · Proxy caregiver training","https://www.law.cornell.edu/regulations/georgia/Ga-Comp-R-Regs-R-111-8-100-.05"],
  gaLiving:["Ga. Comp. R. & Regs. 82-13-1 · Community living rules","https://rules.sos.ga.gov/gac/82-13-1"]
 },
 rules:{
  abuse:[
   "Adults with a disability and older adults: call Adult Protective Services at 1-866-552-4464 and press 3, Monday to Friday, 8 a.m. to 7 p.m. You can report online at any hour.",
   "Children: call the DFCS hotline at 1-855-422-4453 (1-855-GACHILD), 24 hours a day.",
   "In an emergency, call 911 first."],
  incidents:[
   "DBHDD policy 04-106 says which incidents its disability providers must report, and how.",
   "We could not confirm the exact time limits in Georgia. Tell your supervisor right away and follow your agency’s policy.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Under Georgia’s proxy caregiver rules (111-8-100), a trained person without a nursing license can help with health tasks when the person served, or their legal representative, chooses them.",
   "A proxy caregiver must be trained and show the needed knowledge and skills first.",
   "New community living rules (82-13-1) took effect in December 2026. Ask your agency what changed where you work."]
 },
 sources:{abuse:["gaAPS","gaReport","gaKids"],incidents:["gaIncidents","gaTraining"],medication:["gaProxy","gaLiving"]}
});
