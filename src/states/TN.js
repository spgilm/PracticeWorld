/** Tennessee: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"TN",name:"Tennessee",checked:"2026-12-21",
 refs:{
  tnREM:["Tennessee DDA · Reportable Event Management protocol, March 2026 (PDF)","https://www.tn.gov/content/dam/tn/disability-and-aging/documents/provider-information/reportable-event-management/REM%20Protocol%20rev%2003.16.26.pdf"],
  tnAPS:["Tennessee DHS · Adult Protective Services","https://www.tn.gov/humanservices/adults/adult-protective-services.html"],
  tnKids:["Tennessee DCS · Child safety","https://www.tn.gov/dcs/program-areas/child-safety.html"],
  tnMeds:["Tennessee DDA · Nursing services and medication training","https://www.tn.gov/disability-and-aging/about-us/divisions/clinical-services/nursing.html"],
  tnTraining:["TennCare · Training protocol, September 2025 (PDF)","https://www.tn.gov/content/dam/tn/tenncare/documents/LTSSTrainingOperationalProtocolSeptember2025.pdf"]
 },
 rules:{
  abuse:[
   "If the person gets services through the Department of Disability and Aging (DDA), call its Abuse Hotline at 1-888-633-1313 as soon as possible, and no later than 4 hours after a Tier 1 event happens or is found.",
   "Also report to Adult Protective Services at 1-888-277-8366 (1-888-APS-TENN), 24 hours a day, 7 days a week.",
   "Children: call the Child Abuse Hotline at 1-877-237-0004.",
   "In an emergency, call 911 first."],
  incidents:[
   "Tier 1 events are the most serious, such as alleged abuse that led to serious harm. After the call, the written Reportable Event Form is due within 1 business day.",
   "Tier 2 events go on the same form within 1 business day.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff without a nursing license must finish the state’s Medication Administration for Unlicensed Personnel course, 20 hours of class, before giving medication.",
   "If your certification has expired, don’t give medication until it is renewed."]
 },
 sources:{abuse:["tnREM","tnAPS","tnKids"],incidents:["tnREM"],medication:["tnMeds","tnTraining"]}
});
