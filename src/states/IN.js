/** Indiana: reporting, incident and medication rules for direct support staff.
 * Plain-language summary of official sources (listed in refs). Training practice only, not legal advice. */
(typeof stateRules!=="undefined"?stateRules:require("./index.js")).register({code:"IN",name:"Indiana",checked:"2026-12-22",
 refs:{
  inAPS:["Indiana FSSA · Adult Protective Services","https://www.in.gov/fssa/ddars/bba/adult-protective-services/"],
  inKids:["Indiana DCS · Child abuse and neglect hotline","https://www.in.gov/dcs/"],
  inIncident:["460 IAC 6-9-5 · Incident reporting","https://www.law.cornell.edu/regulations/indiana/460-IAC-6-9-5"],
  inTraining:["460 IAC 6-14-4 · Staff training","https://www.law.cornell.edu/regulations/indiana/460-IAC-6-14-4"],
  inMeds:["460 IAC 6-25-4 · Medication administration system","https://www.law.cornell.edu/regulations/indiana/460-IAC-6-25-4"],
  inPolicy:["Indiana DDRS · Incident reporting and management policy (PDF)","https://www.in.gov/fssa/ddrs/files/Incident_Reporting_and_Management.pdf"]
 },
 rules:{
  abuse:[
   "Adults: call Adult Protective Services at 1-800-992-6978, or report online.",
   "Children: call the child abuse and neglect hotline at 1-800-800-5556.",
   "In an emergency, call 911 first."],
  incidents:[
   "The first incident report is due within 24 hours of the incident, or of learning about it (460 IAC 6-9-5).",
   "The provider responsible for the person at the time files the report online with the Bureau of Disabilities Services (BDS).",
   "An incident report never replaces an abuse report."],
  medication:[
   "Before working with a person, staff are trained to give medication, watch for side effects and prevent dangerous mixes (460 IAC 6-14-4).",
   "Only trained and authorized staff give medication, unless the person’s plan says they take their own (460 IAC 6-25-4)."]
 },
 sources:{abuse:["inAPS","inKids"],incidents:["inIncident","inPolicy"],medication:["inTraining","inMeds"]}
});
