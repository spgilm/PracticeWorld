/** Washington: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"WA",name:"Washington",checked:"2026-12-21",
 refs:{
  waReport:["Washington DSHS · Report abuse and neglect","https://www.dshs.wa.gov/report-abuse-and-neglect"],
  waLaw:["RCW 74.34.035 · Reports of abuse of vulnerable adults","https://app.leg.wa.gov/rcw/default.aspx?cite=74.34.035"],
  waKids:["Washington DCYF · Report child abuse or neglect","https://www.dcyf.wa.gov/safety/report-abuse"],
  waMeds:["WAC 388-101D-0315 · Medication and nurse delegation in supported living","https://app.leg.wa.gov/WAC/default.aspx?cite=388-101D-0315"],
  waDelegation:["WAC 246-840-930 · Nurse delegation","https://app.leg.wa.gov/WAC/default.aspx?cite=246-840-930"]
 },
 rules:{
  abuse:[
   "Vulnerable adults: call 1-866-363-4276 (866-END-HARM), 24 hours a day, 7 days a week. Mandated reporters report immediately (RCW 74.34.035).",
   "If you suspect sexual or physical assault, also tell law enforcement immediately.",
   "Children: call the region’s intake line during the day. On nights, weekends and holidays, call 1-866-363-4276.",
   "In an emergency, call 911 first."],
  incidents:[
   "We could not confirm an exact time limit. Report right away and follow your agency’s policy.",
   "Ask your agency who files the report and by when.",
   "An incident report never replaces an abuse report."],
  medication:[
   "In supported living, if a person needs someone to give their medication, a licensed professional does it, or trained staff do it under nurse delegation (WAC 388-101D-0315).",
   "Before any delegated task, finish basic caregiver training and the core nurse delegation training. Insulin needs an extra diabetes course (WAC 246-840-930)."]
 },
 sources:{abuse:["waReport","waLaw","waKids"],incidents:["waLaw"],medication:["waMeds","waDelegation"]}
});
