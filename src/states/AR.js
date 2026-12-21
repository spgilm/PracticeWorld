/** Arkansas: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"AR",name:"Arkansas",checked:"2026-12-21",
 refs:{
  arAPS:["Arkansas DHS · Adult Protective Services","https://humanservices.arkansas.gov/divisions-shared-services/aging-adult-behavioral-health-services/adult-protective-services/"],
  arKids:["Arkansas State Police · Child Abuse Hotline","https://dps.arkansas.gov/law-enforcement/arkansas-state-police/divisions/crimes-against-children/"],
  arCES:["016.05.24 Ark. Code R. 001 · Community and Employment Supports standards","https://www.law.cornell.edu/regulations/arkansas/016-05-24-Ark-Code-R-001"]
 },
 rules:{
  abuse:[
   "Adults: call the Adult Maltreatment Hotline at 1-800-482-8049. You can also report online.",
   "Children: call the Child Abuse Hotline at 1-800-482-5964, 24 hours a day, 7 days a week.",
   "In an emergency, call 911 first."],
  incidents:[
   "In the Community and Employment Supports waiver, report a death or a serious injury within 1 hour.",
   "All other reportable incidents are due within 48 hours, or the next business day if that is later. A guardian is told within 1 hour of discovery.",
   "An incident report never replaces an abuse report."],
  medication:[
   "Staff give medication only as the person’s medication management plan or a prescriber’s order says, and only as the state’s nursing laws allow.",
   "We could not confirm one training certificate for all disability staff in Arkansas.",
   "Follow your agency’s medication policy and its nurse’s instructions."]
 },
 sources:{abuse:["arAPS","arKids"],incidents:["arCES"],medication:["arCES"]}
});
